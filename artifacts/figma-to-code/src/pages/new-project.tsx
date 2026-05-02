import { useState, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateProject,
  useGenerateCode,
  useListTemplates,
  CreateProjectBodyFramework,
  GenerateCodeBodyFramework,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Figma, FileCode2, Sparkles, Loader2, LayoutTemplate } from "lucide-react";
import { useUser } from "@clerk/react";

const formSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters.").max(100),
    description: z.string().max(500).optional(),
    figmaUrl: z
      .string()
      .url("Must be a valid URL.")
      .max(500)
      .optional()
      .or(z.literal("")),
    prompt: z.string().max(2000).optional(),
    framework: z.enum(["react", "html", "vue", "nextjs"] as const),
  })
  .refine((data) => data.figmaUrl || data.prompt, {
    message: "Either a Figma URL or a Prompt is required",
    path: ["figmaUrl"],
  });

export default function NewProject() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const { toast } = useToast();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const params = new URLSearchParams(search);
  const templateId = params.get("template") ? parseInt(params.get("template")!) : undefined;

  const { data: templates } = useListTemplates({
    query: { enabled: !!templateId },
  });

  const createProject = useCreateProject();
  const generateCode = useGenerateCode();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      figmaUrl: "",
      prompt: "",
      framework: "react",
    },
  });

  useEffect(() => {
    if (templateId && templates) {
      const template = templates.find((t) => t.id === templateId);
      if (template) {
        form.setValue("name", template.name);
        form.setValue("prompt", `Build a UI component similar to: ${template.description}. Style: modern, clean, with Tailwind CSS. Match the "${template.category}" category look and feel.`);
        form.setValue("framework", (template.framework as "react" | "html" | "vue" | "nextjs") || "react");
        if (template.description) {
          form.setValue("description", template.description);
        }
      }
    }
  }, [templateId, templates, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user?.id) return;

    try {
      setIsSubmitting(true);

      const project = await createProject.mutateAsync({
        data: {
          userId: user.id,
          name: values.name,
          description: values.description,
          figmaUrl: values.figmaUrl || undefined,
          framework: values.framework as CreateProjectBodyFramework,
        },
      });

      if (values.figmaUrl || values.prompt) {
        generateCode.mutate({
          data: {
            projectId: project.id,
            framework: values.framework as GenerateCodeBodyFramework,
            figmaUrl: values.figmaUrl || undefined,
            prompt: values.prompt || undefined,
          },
        });

        toast({
          title: "Project created!",
          description: "AI generation is starting — you'll see the code shortly.",
        });
      } else {
        toast({
          title: "Project created!",
          description: "Open the editor to start generating code.",
        });
      }

      setLocation(`/projects/${project.id}`);
    } catch {
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: "Failed to create project. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const selectedTemplate = templateId && templates ? templates.find((t) => t.id === templateId) : undefined;

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      <header className="h-16 flex items-center px-6 border-b border-white/10 shrink-0 bg-zinc-950/50 backdrop-blur-md">
        <Button variant="ghost" size="sm" asChild className="text-zinc-400 hover:text-white mr-4">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <div className="font-medium text-white flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          New Project
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center items-start pt-12">
        <div className="w-full max-w-2xl">
          <div className="mb-8 text-center sm:text-left">
            <h1 className="text-3xl font-bold text-white mb-2">Create New Project</h1>
            <p className="text-zinc-400">Import a Figma design or describe what you want to build.</p>
          </div>

          {selectedTemplate && (
            <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20">
              <LayoutTemplate className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">Starting from template: <span className="text-primary">{selectedTemplate.name}</span></p>
                <p className="text-xs text-zinc-400">Form pre-filled — customize as needed.</p>
              </div>
            </div>
          )}

          <Card className="bg-zinc-900/50 border-white/10 shadow-2xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="p-6 sm:p-8 space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-300">Project Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Marketing Landing Page"
                            className="bg-zinc-950 border-white/10 text-white focus-visible:ring-primary/50"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-300">Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Briefly describe the purpose of this project..."
                            className="bg-zinc-950 border-white/10 text-white focus-visible:ring-primary/50 resize-none h-20"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="framework"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-300">Target Framework *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-zinc-950 border-white/10 text-white focus:ring-primary/50">
                              <SelectValue placeholder="Select a framework" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-zinc-900 border-white/10 text-white">
                            <SelectItem value="react">React + Tailwind</SelectItem>
                            <SelectItem value="nextjs">Next.js</SelectItem>
                            <SelectItem value="vue">Vue.js</SelectItem>
                            <SelectItem value="html">Vanilla HTML/CSS</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription className="text-zinc-500">
                          The framework the AI will generate code for.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-zinc-900 px-2 text-zinc-500 font-medium">Source Input</span>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="figmaUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-300 flex items-center gap-2">
                          <Figma className="h-4 w-4" /> Figma URL
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://www.figma.com/file/..."
                            className="bg-zinc-950 border-white/10 text-white focus-visible:ring-primary/50"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-zinc-500">
                          Link to the frame or component you want to convert.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="text-center text-xs font-medium text-zinc-600 uppercase">AND / OR</div>

                  <FormField
                    control={form.control}
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-300 flex items-center gap-2">
                          <Sparkles className="h-4 w-4" /> Text Prompt
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the UI you want to build in detail... e.g. A pricing section with 3 tiers, dark theme, glowing borders on the pro tier."
                            className="bg-zinc-950 border-white/10 text-white focus-visible:ring-primary/50 h-32 resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="text-zinc-500">
                          Provide context or instructions for the AI.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>

                <CardFooter className="p-6 sm:p-8 border-t border-white/10 bg-zinc-950/30 flex justify-end gap-4 rounded-b-xl">
                  <Button variant="ghost" type="button" asChild className="text-zinc-400 hover:text-white">
                    <Link href="/dashboard">Cancel</Link>
                  </Button>
                  <Button
                    type="submit"
                    className="bg-primary hover:bg-primary/90 text-white px-8"
                    disabled={isSubmitting || createProject.isPending}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <FileCode2 className="mr-2 h-4 w-4" />
                        Generate Project
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
      </main>
    </div>
  );
}
