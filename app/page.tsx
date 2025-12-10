import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Mic, BarChart3, Sparkles, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Background effects */}
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-gradient-radial" />
      
      {/* Floating orbs - Beacon colors */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6d8fff]/8 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#a78bfa]/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '-3s' }} />
      
      <div className="relative z-10">
        {/* Navigation */}
        <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center">
            <Image
              src="/beacon-logo-black.svg"
              alt="Beacon TechTorch"
              width={140}
              height={42}
              className="dark:invert"
            />
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Sign in
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="beacon">
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="flex flex-col items-center justify-center px-6 pt-24 pb-32 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6d8fff]/10 border border-[#6d8fff]/20 text-[#6d8fff] text-sm mb-8">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Meeting Analysis</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Understand Your
            <br />
            <span className="gradient-text">Meeting Sentiments</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed">
            Connect your Fireflies.ai account and get AI-powered sentiment analysis 
            for every meeting. Discover insights that help you improve team dynamics 
            and communication.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link href="/login">
              <Button size="lg" variant="beacon" className="px-8 h-12 text-base">
                <span>Start Analyzing</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="px-8 h-12 text-base">
                View Demo
              </Button>
            </Link>
          </div>
        </main>

        {/* Features Section */}
        <section className="px-6 pb-32 max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<Mic className="w-6 h-6" />}
              title="Fireflies Integration"
              description="Seamlessly connect your Fireflies.ai account and automatically sync your meeting transcripts."
            />
            <FeatureCard 
              icon={<Sparkles className="w-6 h-6" />}
              title="AI Sentiment Analysis"
              description="Powered by advanced AI to analyze meeting tone, detect emotions, and provide actionable insights."
            />
            <FeatureCard 
              icon={<BarChart3 className="w-6 h-6" />}
              title="Visual Dashboard"
              description="Track sentiment trends across meetings with an intuitive, beautiful dashboard interface."
            />
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/50 px-6 py-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
            <p>© 2025 Client Sentiment Dashboard.</p>
            <div className="flex items-center gap-6">
              <a href="https://fireflies.ai" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                Fireflies.ai
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="group relative p-6 rounded-2xl bg-card/50 border border-dashed border-border/30 card-hover backdrop-blur-sm">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6d8fff]/20 to-[#a78bfa]/20 flex items-center justify-center text-[#6d8fff] mb-4 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}
