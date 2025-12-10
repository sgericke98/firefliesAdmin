'use server'

import { createClient } from '@/utils/supabase/server'
import { getTranscript, getMeetings, getMeetingType } from '@/lib/fireflies'
import { analyzeMeetingFull } from '@/lib/openai'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Helper to convert sentiment score (1-100) to label
function getSentimentLabel(score: number): 'positive' | 'neutral' | 'negative' | 'mixed' {
  if (score <= 25) return 'positive'
  if (score <= 50) return 'neutral'
  if (score <= 75) return 'mixed'
  return 'negative'
}

export async function analyzeMeetingSentiment(meetingId: string, externalMeetingId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  // Get API Key
  const { data: profile } = await supabase
    .from('profiles')
    .select('fireflies_api_key')
    .eq('id', user.id)
    .single()

  if (!profile?.fireflies_api_key) {
    throw new Error('Fireflies API Key not found')
  }

  try {
    // 1. Fetch Transcript
    const transcript = await getTranscript(profile.fireflies_api_key, externalMeetingId)
    
    // 2. Analyze with full TechTorch prompt
    const analysis = await analyzeMeetingFull(transcript)

    // 3. Update Meeting with full analysis
    const { error } = await supabase
      .from('meetings')
      .update({
        sentiment_label: getSentimentLabel(analysis.sentiment.score),
        sentiment_score: analysis.sentiment.score,
        sentiment_explanation: analysis.sentiment.justification,
        analysis_data: analysis as unknown as Record<string, unknown>,
        risk_score: analysis.riskAssessment.score,
        analyzed_at: new Date().toISOString()
      })
      .eq('id', meetingId)

    if (error) throw error

    revalidatePath('/dashboard')
    return { success: true, analysis }
  } catch (error: any) {
    console.error('Analysis failed:', error)
    throw new Error(error.message || 'Analysis failed')
  }
}

export async function addTestMeeting() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    await supabase.from('meetings').insert({
        user_id: user.id,
        title: 'Weekly Sync',
        external_meeting_id: 'H78Xj9K2mL5n', // Example ID
        started_at: new Date().toISOString(),
        ended_at: new Date(Date.now() + 3600000).toISOString()
    })
    revalidatePath('/dashboard')
}

export async function signout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/login')
}

export async function syncMeetings() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get API Key
    const { data: profile } = await supabase
        .from('profiles')
        .select('fireflies_api_key')
        .eq('id', user.id)
        .single()

    if (!profile?.fireflies_api_key) {
        return { error: 'Fireflies API Key not found' }
    }

    try {
        // Fetch meetings from Fireflies
        const firefliesMeetings = await getMeetings(profile.fireflies_api_key)
        
        if (firefliesMeetings.length === 0) {
            revalidatePath('/dashboard')
            return { success: true, synced: 0 }
        }

        // Upsert meetings into database
        const meetingsToUpsert = firefliesMeetings.map(meeting => {
            // Convert Unix timestamp (milliseconds) to ISO string
            let startedAt = null
            if (meeting.date) {
                // Handle both milliseconds and seconds timestamps
                const timestamp = typeof meeting.date === 'number' 
                    ? (meeting.date > 9999999999 ? meeting.date : meeting.date * 1000)
                    : new Date(meeting.date).getTime()
                startedAt = new Date(timestamp).toISOString()
            }
            
            // Determine if meeting is internal or client
            const meetingType = getMeetingType(meeting.participants)
            
            return {
                user_id: user.id,
                external_meeting_id: meeting.id,
                title: meeting.title || 'Untitled Meeting',
                started_at: startedAt,
                duration_minutes: meeting.duration ? Math.round(meeting.duration / 60) : null,
                participants: meeting.participants,
                meeting_type: meetingType,
                raw_metadata: meeting
            }
        })

        const { error } = await supabase
            .from('meetings')
            .upsert(meetingsToUpsert, { 
                onConflict: 'external_meeting_id,user_id',
                ignoreDuplicates: false 
            })

        if (error) {
            console.error('Error syncing meetings:', error)
            return { error: 'Failed to sync meetings' }
        }

        revalidatePath('/dashboard')
        return { success: true, synced: firefliesMeetings.length }
    } catch (error: any) {
        console.error('Sync failed:', error)
        return { error: error.message || 'Sync failed' }
    }
}

