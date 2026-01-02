import { Sidebar } from "@/components/Sidebar";
import { useProjects, useCreateProject, useDeleteProject } from "@/hooks/use-projects";
import { Plus, Trash2, Code, Terminal, Calendar, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProjectSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const createSchema = insertProjectSchema.pick({ title: true, language: true, userId: true });
type CreateForm = z.infer<typeof createSchema>;

export default function Projects() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: projects, isLoading: isProjectsLoading } = useProjects();
  const createMutation = useCreateProject();
  const deleteMutation = useDeleteProject();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      language: "python",
      userId: user?.id // Will be overwritten in submit handler to be safe
    }
  });

  const onSubmit = (data: CreateForm) => {
    if (!user) return;
    createMutation.mutate({
      ...data,
      userId: user.id,
      code: "# Write your Python code here\nprint('Hello World!')"
    }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        reset();
        toast({ title: "Project created", description: "Start coding!" });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (confirm("Are you sure you want to delete this project?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Project deleted" }),
      });
    }
  };

  if (isAuthLoading || isProjectsLoading) {
    return (
      <div className="flex h-screen bg-background items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen bg-background text-foreground">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Code className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Sign in to view projects</h2>
          <p className="text-muted-foreground mb-8 max-w-md">
            You need to be logged in to create and manage your personal Python projects.
          </p>
          <Link href="/api/login" className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors">
            Sign In with Replit
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <header className="flex items-center justify-between mb-12">
            <div>
              <h1 className="text-4xl font-display font-bold mb-2">My Projects</h1>
              <p className="text-muted-foreground">Manage your scripts and applications.</p>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
                  <Plus className="w-5 h-5" /> New Project
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-card border border-white/10">
                <DialogHeader>
                  <DialogTitle>Create New Project</DialogTitle>
                  <DialogDescription>Start a new coding environment.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Project Title</label>
                    <input 
                      {...register("title")}
                      className="w-full bg-background border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                      placeholder="e.g. Data Analysis Script"
                    />
                    {errors.title && <span className="text-xs text-destructive">{errors.title.message}</span>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Language</label>
                    <select 
                      {...register("language")}
                      className="w-full bg-background border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-primary/50"
                    >
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                    </select>
                  </div>
                  <div className="pt-4 flex justify-end">
                    <button 
                      type="submit" 
                      disabled={createMutation.isPending}
                      className="px-6 py-2 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50"
                    >
                      {createMutation.isPending ? "Creating..." : "Create Project"}
                    </button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {projects?.map((project) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  layout
                >
                  <Link href={`/editor/${project.id}`} className="block h-full group">
                    <div className="h-full bg-card rounded-2xl p-6 border border-white/5 hover:border-primary/50 transition-all hover:shadow-xl hover:shadow-primary/5 flex flex-col relative group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <Terminal className="w-5 h-5" />
                        </div>
                        <button 
                          onClick={(e) => handleDelete(project.id, e)}
                          className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <h3 className="text-xl font-bold mb-2 truncate group-hover:text-primary transition-colors">{project.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-auto">
                        <span className="bg-white/5 px-2 py-1 rounded border border-white/5 font-mono uppercase">
                          {project.language}
                        </span>
                        <div className="flex items-center gap-1 ml-auto">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(project.lastModified || "").toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {projects?.length === 0 && (
              <div className="col-span-full py-16 text-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                <Code className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No projects yet</h3>
                <p className="text-muted-foreground mb-6">Create your first project to start coding.</p>
                <button 
                  onClick={() => setIsDialogOpen(true)}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium"
                >
                  Create Project
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
