import { signup } from '../login/actions'
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import Link from 'next/link'
import Image from 'next/image'

export default function SignupPage() {
  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden bg-background">
      {/* Background effects */}
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-gradient-radial" />
      
      {/* Floating orbs - Beacon colors */}
      <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-[#a78bfa]/8 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/3 right-1/3 w-72 h-72 bg-[#6d8fff]/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
      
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

        {/* Signup Card */}
        <Card className="gradient-border bg-card/80 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">Create your account</CardTitle>
            <CardDescription className="text-muted-foreground">
              Get started with meeting sentiment analysis
            </CardDescription>
          </CardHeader>
          <form action={signup}>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email" 
                  required 
                  pattern=".+@techtorch\.io"
                  title="Please use your @techtorch.io email address"
                  placeholder="you@techtorch.io"
                  className="h-11 bg-background/50 border-border/50 focus:border-[#6d8fff]/50 focus:ring-[#6d8fff]/20 transition-all"
                />
                <p className="text-xs text-muted-foreground">Only @techtorch.io emails allowed</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <Input 
                  id="password" 
                  name="password" 
                  type="password" 
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="h-11 bg-background/50 border-border/50 focus:border-[#6d8fff]/50 focus:ring-[#6d8fff]/20 transition-all"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 pt-2">
              <button 
                type="submit"
                className="w-full h-11 rounded-full btn-beacon text-white font-medium transition-all duration-200 active:scale-[0.98]"
              >
                Create account
              </button>
              <p className="text-sm text-muted-foreground text-center">
                Already have an account?{' '}
                <Link href="/login" className="text-[#6d8fff] hover:text-[#5a7aff] transition-colors">
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>

        {/* Footer text */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          By creating an account, you agree to our Terms of Service
        </p>
      </div>
    </div>
  )
}
