import { useAuth } from "@clerk/react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Figma, FileCode2, Sparkles, Zap } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

export default function Landing() {
  const { isSignedIn } = useAuth();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#0a0a0f]">
      <header className="flex h-16 items-center px-4 md:px-6 border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.svg" alt="DesignAI" className="h-8" />
        </Link>
        <div className="ml-auto flex items-center space-x-4">
          <Link href="/pricing" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors hidden sm:block">
            Pricing
          </Link>
          <Link href="/templates" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors hidden sm:block">
            Templates
          </Link>
          {isSignedIn ? (
            <Link href="/dashboard" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="text-sm font-medium text-white hover:text-white/80 transition-colors">
                Sign In
              </Link>
              <Link href="/sign-up" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        <section className="w-full py-24 md:py-32 lg:py-48 flex justify-center text-center px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
          <div className="container px-4 md:px-6 relative z-10 flex flex-col items-center">
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8 backdrop-blur-sm">
              <Sparkles className="mr-2 h-4 w-4" />
              Next-generation design to code
            </div>
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none max-w-3xl font-serif text-white mb-6">
              AI with an <span className="text-primary italic">Eye</span> for Design
            </h1>
            <p className="mx-auto max-w-[700px] text-zinc-400 md:text-xl mb-12 font-mono">
              Convert Figma designs and text prompts into production-ready React, HTML, Vue, and Next.js code in seconds. Stop hand-coding UIs.
            </p>
            
            <div className="w-full max-w-2xl bg-zinc-900/50 border border-zinc-800 p-2 rounded-2xl shadow-2xl relative group focus-within:border-primary/50 transition-all duration-500">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500"></div>
              <div className="relative bg-zinc-950 rounded-xl p-2 flex flex-col sm:flex-row gap-2 items-center">
                <Input 
                  placeholder="Paste a Figma URL or describe what you want to build..." 
                  className="border-0 bg-transparent text-lg focus-visible:ring-0 focus-visible:ring-offset-0 h-14 w-full placeholder:text-zinc-600"
                />
                <div className="flex gap-2 shrink-0 w-full sm:w-auto p-1">
                  <Button variant="secondary" className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg h-10">
                    <Figma className="mr-2 h-4 w-4" />
                    Import Figma
                  </Button>
                  <Button className="w-full sm:w-auto rounded-lg h-10 bg-primary text-white hover:bg-primary/90">
                    <FileCode2 className="mr-2 h-4 w-4" />
                    Generate
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Placeholder for showcase grid */}
        <section className="w-full py-12 md:py-24 bg-zinc-950">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-white">Built by DesignAI</h2>
              <p className="max-w-[900px] text-zinc-400">See what's possible when AI understands component architecture.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
               <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 aspect-video relative group">
                 <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent z-10 opacity-60"></div>
                 <div className="absolute bottom-4 left-4 z-20">
                   <h3 className="text-lg font-bold text-white">SaaS Dashboard</h3>
                   <p className="text-sm text-zinc-400">React + Tailwind</p>
                 </div>
               </div>
               <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 aspect-video relative group">
                 <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent z-10 opacity-60"></div>
                 <div className="absolute bottom-4 left-4 z-20">
                   <h3 className="text-lg font-bold text-white">E-commerce Store</h3>
                   <p className="text-sm text-zinc-400">Next.js + Framer Motion</p>
                 </div>
               </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-12 bg-zinc-950">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <img src="/logo.svg" alt="DesignAI" className="h-6 mb-4" />
              <p className="text-zinc-500 text-sm max-w-xs">
                The developer-first AI code generator. Turn designs into production-ready code with unprecedented accuracy.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}