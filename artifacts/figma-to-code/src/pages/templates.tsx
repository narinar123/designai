import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useListTemplates, getListTemplatesQueryKey } from "@workspace/api-client-react";
import { ArrowLeft, Sparkles, LayoutTemplate, Star, Code2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Templates() {
  const { isSignedIn } = useAuth();
  const [activeCategory, setActiveCategory] = useState("all");
  
  const { data: templates, isLoading } = useListTemplates(
    undefined,
    { query: { queryKey: getListTemplatesQueryKey() } }
  );

  const categories = ["all", "Landing", "Dashboard", "Marketing", "Forms", "Portfolio"];

  const filteredTemplates = activeCategory === "all" 
    ? templates 
    : templates?.filter(t => t.category.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      <header className="h-16 flex items-center px-6 border-b border-white/10 shrink-0 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
        <Button variant="ghost" size="sm" asChild className="text-zinc-400 hover:text-white mr-4">
          <Link href={isSignedIn ? "/dashboard" : "/"}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <div className="font-medium text-white flex items-center gap-2">
          <LayoutTemplate className="h-4 w-4 text-primary" />
          Template Gallery
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Kickstart your next project</h1>
              <p className="text-zinc-400">Beautiful, responsive templates ready to deploy or customize with AI.</p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === category 
                      ? 'bg-white text-black' 
                      : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-white/5'
                  }`}
                >
                  {category === "all" ? "All Templates" : category}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <Card key={i} className="bg-zinc-900/50 border-white/10 overflow-hidden">
                  <Skeleton className="aspect-video w-full rounded-none" />
                  <CardContent className="p-5">
                    <Skeleton className="h-5 w-2/3 mb-2" />
                    <Skeleton className="h-4 w-1/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredTemplates && filteredTemplates.length > 0 ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {filteredTemplates.map((template) => (
                <div key={template.id} className="break-inside-avoid">
                  <Card className="bg-zinc-900/50 border-white/10 hover:border-primary/50 transition-all duration-300 overflow-hidden group">
                    <div className="relative aspect-[4/3] bg-zinc-950 overflow-hidden border-b border-white/5">
                      {template.thumbnailUrl ? (
                        <img 
                          src={template.thumbnailUrl} 
                          alt={template.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                          <Code2 className="h-12 w-12 text-zinc-800" />
                        </div>
                      )}
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <Button asChild className="bg-primary hover:bg-primary/90 text-white shadow-lg">
                          <Link href={isSignedIn ? `/projects/new?template=${template.id}` : "/sign-up"}>
                            Use Template
                          </Link>
                        </Button>
                      </div>

                      <div className="absolute top-3 left-3 flex gap-2">
                        {template.featured && (
                          <Badge variant="secondary" className="bg-amber-500/20 text-amber-300 border-amber-500/20 backdrop-blur-md">
                            <Star className="h-3 w-3 mr-1 fill-current" /> Featured
                          </Badge>
                        )}
                        <Badge variant="secondary" className="bg-black/50 backdrop-blur-md border-white/10 text-white font-mono text-[10px] uppercase">
                          {template.framework}
                        </Badge>
                      </div>
                    </div>
                    
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-lg text-white mb-1">{template.name}</h3>
                      <p className="text-sm text-zinc-400">{template.description}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 border border-dashed border-white/10 rounded-2xl bg-zinc-900/20">
              <LayoutTemplate className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No templates found</h3>
              <p className="text-zinc-400">Try selecting a different category.</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}