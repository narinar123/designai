import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  useGetProject, 
  getGetProjectQueryKey,
  useUpdateProject,
  useGenerateCode,
  useListExports,
  getListExportsQueryKey,
  useCreateExport,
  useCreateDeployment,
  useListDeployments,
  getListDeploymentsQueryKey,
  Project,
  Export,
  GenerateCodeBodyFramework
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, 
  Play, 
  Code2, 
  Download, 
  Rocket, 
  RefreshCw, 
  Sparkles,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Laptop
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

// Mock syntax highlighting CSS included in index.css

function CodeViewer({ code, language }: { code: string, language: string }) {
  // Simple regex-based syntax highlighting for the mock
  const highlightedCode = code
    .replace(/(".*?"|'.*?'|`.*?`)/g, '<span class="syntax-string">$1</span>')
    .replace(/\b(import|export|from|function|const|let|var|return|if|else|for|while|await|async|class|extends|new)\b/g, '<span class="syntax-keyword">$1</span>')
    .replace(/<([a-zA-Z0-9]+)(\s|>)/g, '<<span class="syntax-tag">$1</span>$2')
    .replace(/<\/([a-zA-Z0-9]+)>/g, '</<span class="syntax-tag">$1</span>>')
    .replace(/([a-zA-Z0-9-]+)=/g, '<span class="syntax-attr">$1</span>=')
    .replace(/\/\/.*/g, '<span class="syntax-comment">$&</span>');

  return (
    <pre className="p-4 text-sm font-mono overflow-auto h-full w-full text-zinc-300 bg-zinc-950/80 leading-relaxed selection:bg-primary/30">
      <code dangerouslySetInnerHTML={{ __html: highlightedCode || '// No code generated yet' }} />
    </pre>
  );
}

export default function Editor({ params }: { params: { id: string } }) {
  const projectId = parseInt(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState("");
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");
  const [selectedFramework, setSelectedFramework] = useState<string>("react");

  const { data: project, isLoading: isLoadingProject } = useGetProject(
    projectId,
    { query: { enabled: !!projectId, queryKey: getGetProjectQueryKey(projectId) } }
  );

  const { data: exports } = useListExports(
    projectId,
    { query: { enabled: !!projectId, queryKey: getListExportsQueryKey(projectId) } }
  );

  const { data: deployments } = useListDeployments(
    { projectId },
    { query: { enabled: !!projectId, queryKey: getListDeploymentsQueryKey({ projectId }) } }
  );

  const generateCode = useGenerateCode();
  const updateProject = useUpdateProject();
  const createExport = useCreateExport();
  const createDeployment = useCreateDeployment();

  useEffect(() => {
    if (project?.framework) {
      setSelectedFramework(project.framework);
    }
  }, [project?.framework]);

  // Polling for status updates if processing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (project?.status === 'processing') {
      interval = setInterval(() => {
        queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
        queryClient.invalidateQueries({ queryKey: getListExportsQueryKey(projectId) });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [project?.status, projectId, queryClient]);

  const latestExport = exports?.[0]; // Assuming API returns descending by date
  const latestDeployment = deployments?.[0];

  const handleGenerate = async () => {
    if (!prompt.trim() && !project?.figmaUrl) {
      toast({ title: "Input required", description: "Provide a prompt or Figma URL.", variant: "destructive" });
      return;
    }

    try {
      // Optimistically update status
      queryClient.setQueryData(getGetProjectQueryKey(projectId), (old: any) => ({...old, status: 'processing'}));
      
      await generateCode.mutateAsync({
        data: {
          projectId: projectId,
          framework: selectedFramework as GenerateCodeBodyFramework,
          prompt: prompt || undefined,
          figmaUrl: project?.figmaUrl || undefined
        }
      });
      
      toast({ title: "Generation started", description: "AI is building your UI..." });
      setPrompt("");
    } catch (err) {
      queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
      toast({ title: "Generation failed", description: "Something went wrong.", variant: "destructive" });
    }
  };

  const handleDeploy = async () => {
    try {
      toast({ title: "Deployment started", description: "Publishing your site..." });
      await createDeployment.mutateAsync({ data: { projectId } });
      queryClient.invalidateQueries({ queryKey: getListDeploymentsQueryKey({ projectId }) });
      queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
      toast({ title: "Deployed successfully!", description: "Your site is live." });
    } catch (err) {
      toast({ title: "Deployment failed", variant: "destructive" });
    }
  };

  const handleDownload = () => {
    if (!latestExport?.code) return;
    const blob = new Blob([latestExport.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-${projectId}-code.${selectedFramework === 'react' ? 'tsx' : 'html'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoadingProject) return <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!project) return <div className="min-h-screen bg-[#0a0a0f] text-white p-8">Project not found</div>;

  const isProcessing = project.status === 'processing';
  const isDeploying = latestDeployment?.status === 'building';
  const hasCode = !!latestExport?.code;

  return (
    <div className="h-screen bg-[#0a0a0f] flex flex-col overflow-hidden">
      {/* Top Toolbar */}
      <header className="h-14 flex items-center justify-between px-4 border-b border-white/10 shrink-0 bg-zinc-950">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild className="text-zinc-400 hover:text-white px-2">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="font-semibold text-white truncate max-w-[200px]">{project.name}</h1>
            <Badge variant="secondary" className={`text-[10px] uppercase font-mono ${
              isProcessing ? 'bg-blue-500/20 text-blue-300' :
              project.status === 'deployed' ? 'bg-purple-500/20 text-purple-300' :
              project.status === 'ready' ? 'bg-emerald-500/20 text-emerald-300' :
              'bg-zinc-800 text-zinc-300'
            }`}>
              {isProcessing ? 'Processing' : project.status}
            </Badge>
          </div>
        </div>

        <div className="flex flex-1 max-w-xl mx-4 gap-2">
          <div className="relative flex-1">
            <Input 
              placeholder="Refine with AI (e.g. 'make the header blue', 'add a footer')..." 
              className="bg-zinc-900 border-white/10 text-sm h-9 pl-9 focus-visible:ring-primary/50 text-white"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              disabled={isProcessing}
            />
            <Sparkles className="absolute left-3 top-2.5 h-4 w-4 text-primary" />
          </div>
          <Button 
            size="sm" 
            className="bg-primary text-white hover:bg-primary/90" 
            onClick={handleGenerate}
            disabled={isProcessing || (!prompt && !project.figmaUrl)}
          >
            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Select value={selectedFramework} onValueChange={setSelectedFramework} disabled={isProcessing}>
            <SelectTrigger className="w-[130px] h-9 bg-zinc-900 border-white/10 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-white/10 text-white">
              <SelectItem value="react">React</SelectItem>
              <SelectItem value="nextjs">Next.js</SelectItem>
              <SelectItem value="vue">Vue</SelectItem>
              <SelectItem value="html">HTML</SelectItem>
            </SelectContent>
          </Select>

          <div className="w-px h-6 bg-white/10 mx-1" />

          <Button 
            variant="outline" 
            size="sm" 
            className="border-white/10 bg-transparent text-white hover:bg-white/5"
            onClick={handleDownload}
            disabled={!hasCode || isProcessing}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          
          <Button 
            size="sm" 
            className="bg-white text-black hover:bg-zinc-200"
            onClick={handleDeploy}
            disabled={!hasCode || isProcessing || isDeploying}
          >
            {isDeploying ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Rocket className="mr-2 h-4 w-4" />
            )}
            {isDeploying ? 'Deploying...' : 'Deploy'}
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 overflow-hidden relative">
        <ResizablePanelGroup direction="horizontal">
          
          {/* Code Panel */}
          <ResizablePanel defaultSize={40} minSize={20} className="bg-zinc-950 border-r border-white/10 flex flex-col relative z-10">
            <div className="h-10 border-b border-white/10 flex items-center px-4 justify-between bg-zinc-950 shrink-0">
              <div className="flex items-center gap-2 text-zinc-400 text-sm">
                <Code2 className="h-4 w-4" />
                <span className="font-mono">{selectedFramework === 'react' ? 'App.tsx' : 'index.html'}</span>
              </div>
            </div>
            <div className="flex-1 overflow-hidden relative">
              {isProcessing ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm z-20">
                  <div className="h-12 w-12 rounded-full border-t-2 border-r-2 border-primary animate-spin mb-4" />
                  <p className="text-zinc-400 font-mono text-sm animate-pulse">Generating UI components...</p>
                </div>
              ) : null}
              <CodeViewer 
                code={latestExport?.code || "// Code will appear here"} 
                language={selectedFramework === 'html' ? 'html' : 'tsx'} 
              />
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle className="bg-white/5 hover:bg-primary/50 transition-colors w-2" />

          {/* Preview Panel */}
          <ResizablePanel defaultSize={60} minSize={30} className="bg-zinc-900 flex flex-col relative z-0">
            <div className="h-10 border-b border-white/10 flex items-center px-4 justify-between bg-zinc-950 shrink-0">
              <div className="flex gap-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-7 px-3 text-xs rounded-full ${activeTab === 'preview' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  onClick={() => setActiveTab('preview')}
                >
                  <Laptop className="h-3 w-3 mr-1.5" /> Preview
                </Button>
              </div>
              
              {latestDeployment?.status === 'live' && (
                <a href={latestDeployment.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center">
                  {latestDeployment.url} <ExternalLink className="h-3 w-3 ml-1" />
                </a>
              )}
            </div>
            
            <div className="flex-1 overflow-hidden bg-white/5 p-4 flex items-center justify-center">
              {isProcessing ? (
                <div className="text-center">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 mb-4 border border-white/5 shadow-xl animate-bounce">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-white font-medium mb-1">AI is thinking</h3>
                  <p className="text-zinc-500 text-sm">Analyzing intent and building structure...</p>
                </div>
              ) : hasCode ? (
                <div className="w-full h-full bg-white rounded-md shadow-2xl overflow-hidden border border-white/10 relative">
                  {/* Simplistic mock of an iframe preview rendering the HTML/CSS */}
                  {selectedFramework === 'html' && latestExport.code ? (
                    <iframe 
                      srcDoc={latestExport.code + (latestExport.cssCode ? `<style>${latestExport.cssCode}</style>` : '')} 
                      className="w-full h-full border-0 bg-white"
                      title="Preview"
                      sandbox="allow-scripts allow-same-origin"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-50 text-zinc-400">
                      <Play className="h-12 w-12 mb-4 opacity-20" />
                      <p>React preview requires a build step. Export code to view.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center max-w-md">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 mb-4 border border-white/5">
                    <Play className="h-8 w-8 text-zinc-500 ml-1" />
                  </div>
                  <h3 className="text-white font-medium mb-2">Ready to Build</h3>
                  <p className="text-zinc-500 text-sm">
                    {project.figmaUrl 
                      ? "Click generate to process your Figma design into code." 
                      : "Enter a prompt in the top bar to start generating UI."}
                  </p>
                </div>
              )}
            </div>
          </ResizablePanel>

        </ResizablePanelGroup>
      </div>
    </div>
  );
}