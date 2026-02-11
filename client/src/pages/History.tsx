import { Link } from "wouter";
import { useResumes } from "@/hooks/use-resumes";
import { Header } from "@/components/Header";
import { ResumeStatusBadge } from "@/components/ResumeStatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Calendar, PlusCircle, SearchX } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function History() {
  const { data: resumes, isLoading } = useResumes();

  // Sort by date desc
  const sortedResumes = resumes?.slice().sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold font-display tracking-tight">History</h1>
              <p className="text-muted-foreground mt-1">Your past resume optimizations</p>
            </div>
            <Link href="/">
              <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">
                <PlusCircle className="w-5 h-5 mr-2" />
                New Alignment
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : sortedResumes && sortedResumes.length > 0 ? (
            <div className="grid gap-4">
              {sortedResumes.map((resume, index) => (
                <motion.div
                  key={resume.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/resumes/${resume.id}`}>
                    <Card className="group p-5 hover:border-primary/50 hover:shadow-md transition-all duration-300 cursor-pointer rounded-2xl border-border/60 bg-card/50 backdrop-blur-sm">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                          <div className="flex items-center space-x-3">
                            <span className="font-mono text-xs text-muted-foreground/70 bg-muted px-2 py-0.5 rounded">
                              #{resume.id}
                            </span>
                            <ResumeStatusBadge status={resume.status} />
                            <span className="text-xs text-muted-foreground flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {format(new Date(resume.createdAt), "MMM d, yyyy 'at' h:mm a")}
                            </span>
                          </div>
                          <p className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {resume.jobDescription.slice(0, 100).split('\n')[0] || "No job title detected"}
                            {resume.jobDescription.length > 100 && "..."}
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-card/30 rounded-3xl border border-dashed border-border">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <SearchX className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold font-display">No history yet</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  You haven't aligned any resumes yet. Start by creating your first optimization.
                </p>
              </div>
              <Link href="/">
                <Button variant="outline" className="mt-4 rounded-xl">Create First Resume</Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
