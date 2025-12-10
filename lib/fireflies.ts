export async function getFirefliesUser(apiKey: string): Promise<{ email: string; name: string } | null> {
  const query = `
    query {
      user {
        email
        name
      }
    }
  `

  try {
    const response = await fetch('https://api.fireflies.ai/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({ query })
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    
    if (data.errors || !data.data?.user) {
      return null
    }

    return {
      email: data.data.user.email,
      name: data.data.user.name
    }
  } catch {
    return null
  }
}

export interface FirefliesMeeting {
  id: string
  title: string
  date: string | number  // Can be ISO string or Unix timestamp
  duration: number
  participants: string[]
  transcript_url: string | null
}

const BATCH_SIZE = 50
const MAX_MEETINGS = 500 // Safety limit

export async function getMeetings(apiKey: string): Promise<FirefliesMeeting[]> {
  const allMeetings: FirefliesMeeting[] = []
  let skip = 0
  let hasMore = true

  while (hasMore && allMeetings.length < MAX_MEETINGS) {
    const query = `
      query Transcripts($limit: Int, $skip: Int) {
        transcripts(limit: $limit, skip: $skip) {
          id
          title
          date
          duration
          participants
          transcript_url
        }
      }
    `

    try {
      const response = await fetch('https://api.fireflies.ai/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({ 
          query,
          variables: { limit: BATCH_SIZE, skip }
        })
      })

      if (!response.ok) {
        console.error('Fireflies API error:', response.statusText)
        break
      }

      const data = await response.json()
      
      if (data.errors) {
        console.error('Fireflies GraphQL errors:', data.errors)
        break
      }

      const transcripts = data.data?.transcripts || []
      allMeetings.push(...transcripts)
      
      // If we got fewer than BATCH_SIZE, we've reached the end
      if (transcripts.length < BATCH_SIZE) {
        hasMore = false
      } else {
        skip += BATCH_SIZE
      }
    } catch (error) {
      console.error('Error fetching meetings:', error)
      break
    }
  }

  return allMeetings
}

// Helper function to determine meeting type based on participants
export function getMeetingType(participants: string[] | null): 'internal' | 'client' {
  if (!participants || participants.length === 0) {
    return 'internal' // Default to internal if no participants
  }

  // Extract all emails from participants
  const emails = participants
    .map(p => extractEmail(p))
    .filter((email): email is string => email !== null)

  // If ANY email is NOT from internal/ignored domains, it's a client meeting
  const hasExternalParticipant = emails.some(email => 
    !email.toLowerCase().endsWith('@techtorch.io') &&
    !email.toLowerCase().endsWith('@gmail.com') &&
    !email.toLowerCase().endsWith('@fireflies.ai')
  )

  return hasExternalParticipant ? 'client' : 'internal'
}

// Helper to extract email from participant string (could be "Name <email>" or just "email" or just name)
function extractEmail(participant: string): string | null {
  if (!participant) return null
  
  // Try to match email pattern - handles formats like:
  // - "email@domain.com"
  // - "Name <email@domain.com>"
  // - "Name (email@domain.com)"
  const emailMatch = participant.match(/[\w.+-]+@[\w.-]+\.\w{2,}/)
  return emailMatch ? emailMatch[0].toLowerCase() : null
}

// Helper to extract external (client) domains from participants
export function getClientDomains(participants: string[] | null): string[] {
  if (!participants || participants.length === 0) return []
  
  const emails = participants
    .map(p => extractEmail(p))
    .filter((email): email is string => email !== null)
  
  const externalDomains = emails
    .filter(email => 
      !email.endsWith('@techtorch.io') &&
      !email.endsWith('@gmail.com') &&
      !email.endsWith('@fireflies.ai')
    )
    .map(email => email.split('@')[1])
  
  // Return unique domains
  return [...new Set(externalDomains)]
}

export async function getTranscript(apiKey: string, meetingId: string) {
  const query = `
    query Transcript($id: String!) {
      transcript(id: $id) {
        sentences {
          text
        }
      }
    }
  `

  // Note: This URL might need to be adjusted based on Fireflies API version/endpoint
  const response = await fetch('https://api.fireflies.ai/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      query,
      variables: { id: meetingId }
    })
  })

  if (!response.ok) {
    throw new Error(`Fireflies API error: ${response.statusText}`)
  }

  const data = await response.json()
  
  if (data.errors) {
      // If transcript is not found or other error
      throw new Error(data.errors[0].message)
  }
  
  const sentences = data.data.transcript?.sentences || []
  return sentences.map((s: any) => s.text).join(' ')
}

