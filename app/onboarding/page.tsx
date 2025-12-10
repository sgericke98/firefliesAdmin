'use client'

import { useState } from 'react'
import { updateFirefliesKey } from './actions'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Key, ExternalLink, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { signout } from '../actions'

export default function OnboardingPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    
    const result = await updateFirefliesKey(formData)
    
    // If we get here, there was an error (successful submission redirects)
    if (result?.error) {
      setError(result.error)
    }
    setIsLoading(false)
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden bg-background">
      {/* Background effects */}
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-gradient-radial" />
      
      {/* Floating orbs - Beacon colors */}
      <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-[#6d8fff]/8 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-[#a78bfa]/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
      
      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="flex items-center justify-center mb-8">
          <Link href="/" className="group">
            <Image
              src="/beacon-logo-black.svg"
              alt="Beacon TechTorch"
              width={160}
              height={48}
              className="dark:invert group-hover:scale-105 transition-transform"
            />
          </Link>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#6d8fff] flex items-center justify-center text-white text-sm">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-sm text-muted-foreground">Account created</span>
          </div>
          <div className="w-8 h-px bg-border/50" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6d8fff] to-[#a78bfa] flex items-center justify-center text-white text-sm font-medium animate-pulse-glow">
              2
            </div>
            <span className="text-sm font-medium">Connect Fireflies</span>
          </div>
        </div>

        {/* Onboarding Card */}
        <Card className="gradient-border bg-card/80 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#6d8fff]/20 to-[#a78bfa]/20 flex items-center justify-center text-[#6d8fff] mx-auto mb-4">
              <Key className="w-7 h-7" />
            </div>
            <CardTitle className="text-2xl">Connect Fireflies.ai</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter your API key to sync your meetings
            </CardDescription>
          </CardHeader>
          <form action={handleSubmit}>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey" className="text-sm font-medium">Fireflies API Key</Label>
                <Input 
                  id="apiKey" 
                  name="apiKey" 
                  type="password" 
                  required 
                  placeholder="your-api-key"
                  disabled={isLoading}
                  className="h-11 bg-background/50 border-border/50 focus:border-[#6d8fff]/50 focus:ring-[#6d8fff]/20 transition-all font-mono"
                />
              </div>
              
              {/* Error message */}
              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
              
              {/* Help text */}
              <div className="p-3 rounded-lg bg-[#6d8fff]/5 border border-[#6d8fff]/10">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You can find your API key in{' '}
                  <a 
                    href="https://app.fireflies.ai/settings" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#6d8fff] hover:text-[#5a7aff] inline-flex items-center gap-1 transition-colors font-medium"
                  >
                    Fireflies settings
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {' '}under the <span className="font-medium text-foreground">Developer Settings</span> tab.
                </p>
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-full btn-beacon text-white font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  'Save & Continue'
                )}
              </button>
            </CardFooter>
          </form>
        </Card>

        {/* Footer text */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          Your API key is stored securely and encrypted
        </p>
        <form action={signout} className="text-center mt-4">
          <button type="submit" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Sign out and start over
          </button>
        </form>
      </div>
    </div>
  )
}
