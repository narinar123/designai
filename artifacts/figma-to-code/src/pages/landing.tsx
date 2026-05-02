import { useState } from "react";
import { useAuth } from "@clerk/react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Figma, FileCode2, Sparkles, Zap, ArrowRight } from "lucide-react";

const SHOWCASE = [
  { title: "SaaS Dashboard", tech: "React + Tailwind" },
  { title: "E-commerce Store", tech: "Next.js + Framer Motion" },
  { title: "Marketing Landing", tech: "HTML + CSS" },
  { title: "Mobile App UI", tech: "React Native" },
];

const FEATURES = [
  {
    icon: Figma,
    title: "Figma Integration",
    description: "Paste any Figma URL and our AI analyzes the design structure, components, and styles.",
  },
  {
    icon: Zap,
    title: "Instant Generation",
    description: "Get production-ready code in seconds — React, HTML, Vue, or Next.js. Your choice.",
  },
  {
    icon: CheckCircle2,
    title: "Clean Code Output",
    description: "Tailwind CSS, accessibility best practices, and semantic HTML baked in by default.",
  },
  {
    icon: Sparkles,
    title: "AI Refinement",
    description: "Iteratively refine with natural language. Just say 'make the header purple'.",
  },
];

export default function Landing() {
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const [inputValue, setInputValue] = useState("");

  const handleGenerate = () => {
    if (isSignedIn) {
      setLocation("/projects/new");
    } else {
      setLocation("/sign-up");
    }
  };

  const handleImportFigma = () => {
    if (isSignedIn) {
      setLocation("/projects/new");
    } else {
      setLocation("/sign-up");
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[#0a0a0f]">
      <header className="flex h-16 items-center px-4 md:px-6 border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.svg" alt="DesignAI" className="h-8" />
        </Link>
        <nav className="ml-auto flex items-center space-x-4">
          <Link
            href="/pricing"
            className="text-sm font-medium text-muted-foreground hover:text-white transition-colors hidden sm:block"
          >
            Pricing
          </Link>
          <Link
            href="/templates"
            className="text-sm font-medium text-muted-foreground hover:text-white transition-colors hidden sm:block"
          >
            Templates
          </Link>
          {isSignedIn ? (
            <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-white">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="text-white hover:text-white/80">
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-white">
                <Link href="/sign-up">Get Started</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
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
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500 pointer-events-none" />
              <div className="relative bg-zinc-950 rounded-xl p-2 flex flex-col sm:flex-row gap-2 items-center">
                <Input
                  placeholder="Paste a Figma URL or describe what you want to build..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                  className="border-0 bg-transparent text-lg focus-visible:ring-0 focus-visible:ring-offset-0 h-14 w-full placeholder:text-zinc-600"
                />
                <div className="flex gap-2 shrink-0 w-full sm:w-auto p-1">
                  <Button
                    variant="secondary"
                    className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg h-10"
                    onClick={handleImportFigma}
                  >
                    <Figma className="mr-2 h-4 w-4" />
                    Import Figma
                  </Button>
                  <Button
                    className="w-full sm:w-auto rounded-lg h-10 bg-primary text-white hover:bg-primary/90"
                    onClick={handleGenerate}
                  >
                    <FileCode2 className="mr-2 h-4 w-4" />
                    Generate
                  </Button>
                </div>
              </div>
            </div>

            <p className="mt-4 text-sm text-zinc-600">
              No credit card required · Free tier available
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="w-full py-24 bg-zinc-950">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-white mb-4">
                Everything you need to ship faster
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto">
                From Figma frame to production code in one click. No configuration, no boilerplate.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex flex-col items-start">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase */}
        <section className="w-full py-24">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-white mb-4">
                Built by DesignAI
              </h2>
              <p className="text-zinc-400 max-w-xl">
                See what's possible when AI understands component architecture.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {SHOWCASE.map(({ title, tech }) => (
                <div
                  key={title}
                  className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 aspect-video relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent opacity-60" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FileCode2 className="h-16 w-16 text-zinc-700 group-hover:text-zinc-600 transition-colors" />
                  </div>
                  <div className="absolute bottom-4 left-4 z-20">
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <p className="text-sm text-zinc-400">{tech}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="w-full py-24 bg-zinc-950">
          <div className="container px-4 md:px-6 mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-white mb-4">
              Ready to ship 10× faster?
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto mb-8">
              Join developers who've stopped writing boilerplate UI code by hand.
            </p>
            <Button
              asChild
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white rounded-full px-10 text-base"
            >
              <Link href={isSignedIn ? "/dashboard" : "/sign-up"}>
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-12 bg-zinc-950">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <img src="/logo.svg" alt="DesignAI" className="h-6 mb-4" />
              <p className="text-zinc-500 text-sm max-w-xs">
                The developer-first AI code generator. Turn designs into production-ready code with unprecedented accuracy.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><Link href="/templates" className="hover:text-white transition-colors">Templates</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Account</h4>
              <ul className="space-y-2 text-sm text-zinc-500">
                <li><Link href="/sign-in" className="hover:text-white transition-colors">Sign In</Link></li>
                <li><Link href="/sign-up" className="hover:text-white transition-colors">Sign Up</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/5 text-center text-xs text-zinc-600">
            © {new Date().getFullYear()} DesignAI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
