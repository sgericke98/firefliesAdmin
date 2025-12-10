'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getFirefliesUser } from '@/lib/fireflies'

export async function updateFirefliesKey(formData: FormData): Promise<{ error: string } | never> {
  const apiKey = formData.get('apiKey') as string
  
  if (!apiKey) {
    return { error: 'API Key is required' }
  }

  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Validate that the API key belongs to the same email
  const firefliesUser = await getFirefliesUser(apiKey)
  
  if (!firefliesUser) {
    return { error: 'Invalid API key. Please check your key and try again.' }
  }

  // Compare emails (case-insensitive)
  const userEmail = user.email?.toLowerCase()
  const firefliesEmail = firefliesUser.email?.toLowerCase()

  if (userEmail !== firefliesEmail) {
    return { 
      error: `Email mismatch: Your account email (${user.email}) doesn't match the Fireflies account email (${firefliesUser.email}). Please use an API key from the same email account.` 
    }
  }

  const { error } = await supabase
    .from('profiles')
    .upsert({ id: user.id, fireflies_api_key: apiKey, updated_at: new Date().toISOString() })

  if (error) {
    console.error('Error updating profile:', error)
    return { error: 'Failed to save API key. Please try again.' }
  }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}
