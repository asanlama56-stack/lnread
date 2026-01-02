import { Sidebar } from "@/components/Sidebar";
import { useLessons } from "@/hooks/use-lessons";
import { Book, ChevronRight, Star, Clock, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Lessons() {
  const { data: lessons, isLoading, error } = useLessons();

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <header className="mb-12">
            <h1 className="text-4xl font-display font-bold mb-4">Interactive Lessons</h1>
            <p className="text-muted-foreground text-lg">Master Python concepts through hands-on coding exercises.</p>
          </header>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-48 bg-card animate-pulse rounded-2xl border border-white/5" />
              ))}
            </div>
          ) : error ? (
            <div className="p-8 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3">
              <AlertCircle className="w-6 h-6" />
              <p>Failed to load lessons. Please try again later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lessons?.map((lesson, index) => (
                <motion.div
                  key={lesson.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/lessons/${lesson.id}`} className="group block h-full">
                    <div className="h-full bg-card rounded-2xl p-6 border border-white/5 hover:border-primary/50 transition-all hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
                      
                      <div className="flex justify-between items-start mb-4 relative z-10">
                        <span className={`
                          px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                          ${lesson.difficulty === 'beginner' ? 'bg-green-500/10 text-green-500' : 
                            lesson.difficulty === 'intermediate' ? 'bg-yellow-500/10 text-yellow-500' : 
                            'bg-red-500/10 text-red-500'}
                        `}>
                          {lesson.difficulty}
                        </span>
                        <Star className="w-5 h-5 text-muted-foreground group-hover:text-yellow-400 transition-colors" />
                      </div>

                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{lesson.title}</h3>
                      <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                        {lesson.description}
                      </p>

                      <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>15 mins</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
