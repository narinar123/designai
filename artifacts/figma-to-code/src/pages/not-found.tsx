import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0a0a0f]">
      <div className="text-center px-4">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-zinc-900 border border-white/10 mb-6">
          <AlertCircle className="h-10 w-10 text-zinc-400" />
        </div>
        <h1 className="text-5xl font-bold text-white mb-3">404</h1>
        <p className="text-xl text-zinc-400 mb-8">Page not found</p>
        <Button asChild className="bg-primary hover:bg-primary/90 text-white rounded-full px-8">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
