import { useParams, Link } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { CodeEditor } from "@/components/CodeEditor";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useUpdateProject } from "@/hooks/use-projects";
import { AiChatPanel } from "@/components/AiChatPanel";
import { Play, Save, Loader2, ArrowLeft, Terminal } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = parseInt(id || "0");
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { data: project, isLoading } = useQuery({
    queryKey: [api.projects.list.path, projectId],
    queryFn: async () => {
      // In a real app we'd have a specific get-by-id endpoint for projects or filter from list
      // For now we'll fetch list and find (simplified)
      const res = await fetch(api.projects.list.path);
      if (!res.ok) throw new Error("Failed");
      const list = await res.json();
      return list.find((p: any) => p.id === projectId);
    },
    enabled: !!projectId
  });

  const updateMutation = useUpdateProject();
  const [code, setCode] = useState("");
  const [output, setOutput] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    if (project) setCode(project.code);
  }, [project]);

  const handleSave = () => {
    if (!project) return;
    updateMutation.mutate({ id: projectId, code }, {
      onSuccess: () => toast({ title: "Saved successfully" }),
      onError: () => toast({ title: "Failed to save", variant: "destructive" })
    });
  };

  const handleRun = async () => {
    setIsExecuting(true);
    setOutput([]); // Clear previous
    
    // Simulate execution for demo
    setTimeout(() => {
      setOutput(["> Running script...", "Hello World!", "[Process finished with exit code 0]"]);
      setIsExecuting(false);
    }, 1000);
  };

  if (isLoading || !project) {
    return (
      <div className="h-screen flex items-center justify-center bg-background text-foreground">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <header className="h-16 border-b border-white/5 bg-card flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <Link href="/projects" className="p-2 hover:bg-white/5 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Link>
            <div>
              <h1 className="font-bold text-sm">{project.title}</h1>
              <p className="text-xs text-muted-foreground">{project.language}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="px-4 py-2 text-xs font-bold flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> 
              {updateMutation.isPending ? "Saving..." : "Save"}
            </button>
            <button 
              onClick={handleRun}
              disabled={isExecuting}
              className="px-4 py-2 text-xs font-bold flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors shadow-lg shadow-green-900/20"
            >
              {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              Run
            </button>
          </div>
        </header>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col relative bg-[#1e1e1e]">
          <div className="flex-1 relative">
            <CodeEditor 
              code={code} 
              language={project.language} 
              onChange={(val) => setCode(val || "")} 
            />
          </div>
          
          {/* Terminal / Output */}
          <div className="h-48 bg-black border-t border-white/10 p-4 font-mono text-sm overflow-y-auto">
            <div className="flex items-center gap-2 text-muted-foreground mb-2 border-b border-white/5 pb-2">
              <Terminal className="w-4 h-4" /> 
              <span className="text-xs font-bold uppercase tracking-wider">Console Output</span>
            </div>
            {output.length === 0 ? (
              <span className="text-muted-foreground/50 italic">Ready to execute...</span>
            ) : (
              <div className="space-y-1">
                {output.map((line, i) => (
                  <div key={i} className={line.startsWith(">") ? "text-yellow-500" : line.startsWith("[") ? "text-blue-400" : "text-white"}>
                    {line}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <AiChatPanel context={code} />
    </div>
  );
}
