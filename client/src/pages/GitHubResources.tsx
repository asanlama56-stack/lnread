import { Sidebar } from "@/components/Sidebar";
import { useGithubResources, useAddGithubResource, useFetchGithubContent } from "@/hooks/use-github";
import { Github, Plus, ExternalLink, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";

export default function GitHubResources() {
  const { user } = useAuth();
  const { data: resources, isLoading } = useGithubResources();
  const addMutation = useAddGithubResource();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [newResource, setNewResource] = useState({ name: "", url: "", description: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    addMutation.mutate({ ...newResource, userId: user.id }, {
      onSuccess: () => {
        setIsOpen(false);
        setNewResource({ name: "", url: "", description: "" });
        toast({ title: "Resource added" });
      },
      onError: () => toast({ title: "Failed to add", variant: "destructive" })
    });
  };

  if (!user) {
    return (
      <div className="flex h-screen bg-background text-foreground">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <Github className="w-20 h-20 text-muted-foreground mb-6" />
          <h2 className="text-3xl font-bold mb-4">GitHub Library</h2>
          <p className="text-muted-foreground mb-8">Sign in to save and manage GitHub repositories.</p>
          <Link href="/api/login" className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-xl">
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
              <h1 className="text-4xl font-display font-bold mb-2">GitHub Resources</h1>
              <p className="text-muted-foreground">Curate a library of code snippets and repositories.</p>
            </div>
            
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-foreground font-bold rounded-xl hover:bg-white/10 transition-all">
                  <Plus className="w-5 h-5" /> Add Resource
                </button>
              </DialogTrigger>
              <DialogContent className="bg-card border border-white/10">
                <DialogHeader>
                  <DialogTitle>Add GitHub Resource</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                  <input
                    placeholder="Repository Name"
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-2 focus:border-primary"
                    value={newResource.name}
                    onChange={e => setNewResource({...newResource, name: e.target.value})}
                    required
                  />
                  <input
                    placeholder="GitHub URL (e.g. raw.githubusercontent.com/...)"
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-2 focus:border-primary"
                    value={newResource.url}
                    onChange={e => setNewResource({...newResource, url: e.target.value})}
                    required
                  />
                  <textarea
                    placeholder="Description (Optional)"
                    className="w-full bg-background border border-white/10 rounded-lg px-4 py-2 focus:border-primary h-24 resize-none"
                    value={newResource.description}
                    onChange={e => setNewResource({...newResource, description: e.target.value})}
                  />
                  <button type="submit" className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-bold">
                    Add to Library
                  </button>
                </form>
              </DialogContent>
            </Dialog>
          </header>

          {isLoading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
          ) : (
            <div className="grid gap-4">
              {resources?.map((res) => (
                <div key={res.id} className="p-6 rounded-xl bg-card border border-white/5 hover:border-primary/50 transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                      <Github className="w-6 h-6 text-foreground" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{res.name}</h3>
                      <p className="text-muted-foreground text-sm">{res.description || "No description provided."}</p>
                      <p className="text-xs text-muted-foreground/50 mt-1 truncate max-w-md">{res.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={res.url} target="_blank" rel="noreferrer" className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-foreground">
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              ))}
              {resources?.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">No resources added yet.</div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
