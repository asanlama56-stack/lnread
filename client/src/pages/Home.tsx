import { Sidebar } from "@/components/Sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Code, BookOpen, Github, Sparkles, ArrowRight, Play } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { user } = useAuth();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto space-y-12">
          
          {/* Hero Section */}
          <section className="relative py-12 rounded-3xl bg-gradient-to-br from-primary/10 via-purple-500/5 to-background border border-primary/10 overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <Code className="w-64 h-64 text-primary rotate-12" />
            </div>
            <div className="relative z-10 px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6">
                  <Sparkles className="w-3 h-3" />
                  <span>Powered by Cerebras AI</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 leading-tight">
                  Welcome back, <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
                    {user?.username || "Developer"}
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mb-8 leading-relaxed">
                  Ready to continue your Python journey? Dive back into your projects or start a new AI-guided lesson.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/projects" className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all flex items-center gap-3">
                    <Play className="w-5 h-5 fill-current" /> Continue Coding
                  </Link>
                  <Link href="/lessons" className="px-8 py-4 rounded-xl bg-card border border-white/10 font-bold hover:bg-white/5 transition-colors flex items-center gap-3">
                    <BookOpen className="w-5 h-5" /> Browse Lessons
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Quick Actions Grid */}
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <motion.div variants={item} className="group p-6 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-all hover:shadow-2xl hover:shadow-primary/5 cursor-pointer relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Code className="w-24 h-24" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4 text-blue-400 group-hover:scale-110 transition-transform duration-300">
                <Code className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">My Projects</h3>
              <p className="text-muted-foreground text-sm mb-4">Manage and edit your Python scripts.</p>
              <Link href="/projects" className="inline-flex items-center text-sm font-bold text-blue-400 hover:text-blue-300">
                View Projects <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </motion.div>

            <motion.div variants={item} className="group p-6 rounded-2xl bg-card border border-white/5 hover:border-purple-500/50 transition-all hover:shadow-2xl hover:shadow-purple-500/5 cursor-pointer relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <BookOpen className="w-24 h-24" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4 text-purple-400 group-hover:scale-110 transition-transform duration-300">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Interactive Lessons</h3>
              <p className="text-muted-foreground text-sm mb-4">Learn Python concepts with AI assistance.</p>
              <Link href="/lessons" className="inline-flex items-center text-sm font-bold text-purple-400 hover:text-purple-300">
                Start Learning <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </motion.div>

            <motion.div variants={item} className="group p-6 rounded-2xl bg-card border border-white/5 hover:border-green-500/50 transition-all hover:shadow-2xl hover:shadow-green-500/5 cursor-pointer relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Github className="w-24 h-24" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4 text-green-400 group-hover:scale-110 transition-transform duration-300">
                <Github className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">GitHub Resources</h3>
              <p className="text-muted-foreground text-sm mb-4">Import and study real-world code.</p>
              <Link href="/github" className="inline-flex items-center text-sm font-bold text-green-400 hover:text-green-300">
                Browse Library <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats / Activity placeholder */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-card border border-white/5">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Recent Activity
              </h3>
              <div className="space-y-6">
                {[1, 2, 3].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xs font-mono text-muted-foreground">
                      PY
                    </div>
                    <div>
                      <p className="font-medium text-sm">Updated "Data Analysis Script"</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Simple ad/promo for AI */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/20 flex flex-col justify-center items-center text-center">
              <Bot className="w-16 h-16 text-indigo-400 mb-6" />
              <h3 className="text-2xl font-bold mb-2">Stuck on a problem?</h3>
              <p className="text-indigo-200 mb-6 max-w-sm">
                Our Cerebras-powered AI tutor is available 24/7 to help debug code and explain concepts.
              </p>
              <button className="px-6 py-3 rounded-xl bg-white text-indigo-900 font-bold hover:bg-indigo-50 transition-colors">
                Ask AI Assistant
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
