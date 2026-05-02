import { useState, useMemo } from "react";
import { useAuth, useUser } from "@clerk/react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  useListProjects,
  getListProjectsQueryKey,
  useGetDashboardStats,
  getGetDashboardStatsQueryKey,
  useListActivity,
  getListActivityQueryKey,
  useDeleteProject,
} from "@workspace/api-client-react";
import {
  LayoutGrid,
  Plus,
  Search,
  Code2,
  Rocket,
  FolderGit2,
  Clock,
  ChevronRight,
  LogOut,
  Figma,
  FileCode2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const FRAMEWORKS = ["all", "react", "html", "vue", "nextjs"] as const;
type FrameworkFilter = (typeof FRAMEWORKS)[number];

export default function Dashboard() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [frameworkFilter, setFrameworkFilter] = useState<FrameworkFilter>("all");

  const { data: projects, isLoading: isLoadingProjects } = useListProjects(
    { userId: user?.id },
    { query: { enabled: !!user?.id, queryKey: getListProjectsQueryKey({ userId: user?.id }) } }
  );

  const { data: stats, isLoading: isLoadingStats } = useGetDashboardStats(
    { userId: user?.id },
    { query: { enabled: !!user?.id, queryKey: getGetDashboardStatsQueryKey({ userId: user?.id }) } }
  );

  const { data: activities, isLoading: isLoadingActivity } = useListActivity(
    { userId: user?.id, limit: 10 },
    { query: { enabled: !!user?.id, queryKey: getListActivityQueryKey({ userId: user?.id, limit: 10 }) } }
  );

  const deleteProject = useDeleteProject();

  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    return projects.filter((p) => {
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description ?? "").toLowerCase().includes(search.toLowerCase());
      const matchesFramework =
        frameworkFilter === "all" || p.framework === frameworkFilter;
      return matchesSearch && matchesFramework;
    });
  }, [projects, search, frameworkFilter]);

  const handleSignOut = () => {
    signOut(() => setLocation("/"));
  };

  const handleDelete = async (projectId: number, projectName: string) => {
    try {
      await deleteProject.mutateAsync({ id: projectId });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey({ userId: user?.id }) }),
        queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey({ userId: user?.id }) }),
        queryClient.invalidateQueries({ queryKey: getListActivityQueryKey({ userId: user?.id }) }),
      ]);
      toast({ title: "Project deleted", description: `"${projectName}" was removed.` });
    } catch {
      toast({ title: "Delete failed", description: "Could not delete project.", variant: "destructive" });
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-zinc-950/50 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-white/10 shrink-0">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="DesignAI" className="h-6" />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-6">
          <nav className="flex flex-col gap-2">
            <Button
              variant="secondary"
              className="justify-start bg-white/5 hover:bg-white/10 text-white"
              asChild
            >
              <Link href="/dashboard">
                <LayoutGrid className="mr-2 h-4 w-4" />
                Projects
              </Link>
            </Button>
            <Button
              variant="ghost"
              className="justify-start text-zinc-400 hover:text-white hover:bg-white/5"
              asChild
            >
              <Link href="/templates">
                <Sparkles className="mr-2 h-4 w-4" />
                Templates
              </Link>
            </Button>
            <Button
              variant="ghost"
              className="justify-start text-zinc-400 hover:text-white hover:bg-white/5"
              asChild
            >
              <Link href="/pricing">
                <Rocket className="mr-2 h-4 w-4" />
                Billing
              </Link>
            </Button>
          </nav>

          <div>
            <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3 px-2">
              Recent Activity
            </h3>
            <div className="space-y-1">
              {isLoadingActivity
                ? Array(3)
                    .fill(0)
                    .map((_, i) => (
                      <div key={i} className="px-2 py-2 flex items-start gap-3">
                        <Skeleton className="h-2 w-2 rounded-full mt-1.5" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-2 w-12" />
                        </div>
                      </div>
                    ))
                : activities?.map((activity) => (
                    <div
                      key={activity.id}
                      className="px-2 py-2 flex items-start gap-3 rounded-md hover:bg-white/5 transition-colors group cursor-default"
                    >
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-primary/50 group-hover:bg-primary transition-colors shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-300 line-clamp-2 leading-tight">
                          {activity.description}
                        </p>
                        <p className="text-xs text-zinc-600 mt-1">
                          {format(new Date(activity.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))}
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-white/10">
          <Button
            variant="ghost"
            className="w-full justify-start text-zinc-400 hover:text-white hover:bg-white/5"
            onClick={handleSignOut}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-white/10 shrink-0 bg-zinc-950/30 backdrop-blur-sm">
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-zinc-900/50 border-white/10 focus-visible:ring-primary/50 text-sm h-9"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild className="bg-primary hover:bg-primary/90 text-white rounded-full px-6">
              <Link href="/projects/new">
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Link>
            </Button>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-zinc-900/50 border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between pb-2">
                    <p className="text-sm font-medium text-zinc-400">Total Projects</p>
                    <FolderGit2 className="h-4 w-4 text-zinc-500" />
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {isLoadingStats ? (
                      <Skeleton className="h-9 w-16" />
                    ) : (
                      stats?.totalProjects ?? 0
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-zinc-900/50 border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between pb-2">
                    <p className="text-sm font-medium text-zinc-400">Generated Exports</p>
                    <Code2 className="h-4 w-4 text-zinc-500" />
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {isLoadingStats ? (
                      <Skeleton className="h-9 w-16" />
                    ) : (
                      stats?.totalExports ?? 0
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-zinc-900/50 border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between pb-2">
                    <p className="text-sm font-medium text-zinc-400">Deployments</p>
                    <Rocket className="h-4 w-4 text-zinc-500" />
                  </div>
                  <div className="text-3xl font-bold text-white">
                    {isLoadingStats ? (
                      <Skeleton className="h-9 w-16" />
                    ) : (
                      stats?.totalDeployments ?? 0
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Projects Section */}
            <div>
              <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                <h2 className="text-xl font-semibold text-white tracking-tight">Your Projects</h2>
                <div className="flex gap-2 flex-wrap">
                  {FRAMEWORKS.map((fw) => (
                    <button
                      key={fw}
                      onClick={() => setFrameworkFilter(fw)}
                      className={`px-3 py-1.5 text-xs rounded-full font-medium transition-colors border ${
                        frameworkFilter === fw
                          ? "bg-white text-black border-white"
                          : "bg-transparent text-zinc-400 border-white/10 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {fw === "all" ? "All" : fw.charAt(0).toUpperCase() + fw.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {isLoadingProjects ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array(6)
                    .fill(0)
                    .map((_, i) => (
                      <Card key={i} className="bg-zinc-900/50 border-white/10 overflow-hidden">
                        <Skeleton className="h-40 w-full rounded-none" />
                        <CardContent className="p-5">
                          <Skeleton className="h-5 w-2/3 mb-2" />
                          <Skeleton className="h-4 w-1/3" />
                        </CardContent>
                      </Card>
                    ))}
                </div>
              ) : filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProjects.map((project) => (
                    <Card
                      key={project.id}
                      className="bg-zinc-900/50 border-white/10 hover:border-primary/50 transition-all duration-300 overflow-hidden group cursor-pointer h-full flex flex-col"
                    >
                      <Link href={`/projects/${project.id}`} className="flex flex-col flex-1">
                        <div className="aspect-video bg-zinc-950 relative overflow-hidden border-b border-white/5">
                          {project.thumbnailUrl ? (
                            <img
                              src={project.thumbnailUrl}
                              alt={project.name}
                              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity group-hover:scale-105 duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-800 group-hover:text-zinc-700 transition-colors">
                              <Figma className="w-16 h-16" />
                            </div>
                          )}
                          <div className="absolute top-3 left-3 flex gap-2">
                            <Badge
                              variant="secondary"
                              className="bg-black/50 backdrop-blur-md border-white/10 text-white font-mono text-[10px] uppercase"
                            >
                              {project.framework}
                            </Badge>
                            <Badge
                              variant="secondary"
                              className={`backdrop-blur-md border-white/10 font-mono text-[10px] uppercase ${
                                project.status === "ready"
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : project.status === "processing"
                                    ? "bg-blue-500/20 text-blue-300"
                                    : project.status === "deployed"
                                      ? "bg-purple-500/20 text-purple-300"
                                      : "bg-zinc-500/20 text-zinc-300"
                              }`}
                            >
                              {project.status}
                            </Badge>
                          </div>
                        </div>
                        <CardContent className="p-5 flex-1">
                          <h3 className="font-semibold text-lg text-white mb-1 group-hover:text-primary transition-colors flex items-center justify-between">
                            {project.name}
                            <ChevronRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          </h3>
                          <p className="text-sm text-zinc-400 line-clamp-2">
                            {project.description || "No description provided."}
                          </p>
                        </CardContent>
                      </Link>
                      <CardFooter className="px-5 py-4 border-t border-white/5 flex items-center justify-between mt-auto">
                        <div className="flex items-center text-xs text-zinc-500">
                          <Clock className="mr-1 h-3 w-3" />
                          {format(new Date(project.updatedAt), "MMM d, yyyy")}
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-zinc-600 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-all"
                              onClick={(e) => e.preventDefault()}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-zinc-900 border-white/10 text-white">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete project?</AlertDialogTitle>
                              <AlertDialogDescription className="text-zinc-400">
                                This will permanently delete &quot;{project.name}&quot; and all its exports. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="border-white/10 text-zinc-300 hover:bg-white/5">Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-red-600 hover:bg-red-700 text-white"
                                onClick={() => handleDelete(project.id, project.name)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : projects && projects.length > 0 ? (
                <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl bg-zinc-900/20">
                  <Search className="h-10 w-10 text-zinc-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No results</h3>
                  <p className="text-zinc-400 text-sm">
                    No projects match your current filters.
                  </p>
                  <Button
                    variant="ghost"
                    className="mt-4 text-zinc-400 hover:text-white"
                    onClick={() => { setSearch(""); setFrameworkFilter("all"); }}
                  >
                    Clear filters
                  </Button>
                </div>
              ) : (
                <div className="text-center py-24 border border-dashed border-white/10 rounded-2xl bg-zinc-900/20">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-zinc-900 mb-4">
                    <FileCode2 className="h-8 w-8 text-zinc-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
                  <p className="text-zinc-400 max-w-sm mx-auto mb-6">
                    Start by creating a new project from a Figma URL or a text prompt.
                  </p>
                  <Button asChild className="bg-primary hover:bg-primary/90 text-white rounded-full px-8">
                    <Link href="/projects/new">Create Project</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
