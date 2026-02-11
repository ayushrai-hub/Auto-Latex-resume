import { useParams, Link } from "wouter";
import { useResume } from "@/hooks/use-resumes";
import { Header } from "@/components/Header";
import { Editor } from "@/components/Editor";
import { ResumeStatusBadge } from "@/components/ui/resume-status-badge"; // Corrected path assumption
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  ArrowLeft, 
  Copy, 
  Download, 
  CheckCircle, 
  RefreshCw,
  Sparkles 
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { ResumeStatusBadge as StatusBadge } from "@/components/ResumeStatusBadge";

export default function ResumeDetail() {
  const { id } = useParams();
  const resumeId = id ? parseInt(id) : null;
  const { data: resume, isLoading, error } = useResume(resumeId);
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  // If we just finished processing, show a success toast
  useEffect(() => {
    if (resume?.status === "completed" && !sessionStorage.getItem(`notified-${resume.id}`)) {
      toast({
        title: "Optimization Complete!",
        description: "Your resume has been aligned to the job description.",
        duration: 5000,
      });
      sessionStorage.setItem(`notified-${resume.id}`, "true");
    }
  }, [resume?.status, resume?.id, toast]);

  const handleCopy = () => {
    if (resume?.alignedLatex) {
      navigator.clipboard.writeText(resume.alignedLatex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied to clipboard",
        description: "You can now paste it into Overleaf or your editor.",
      });
    }
  };

  const handleDownload = () => {
    if (resume?.alignedLatex) {
      const blob = new Blob([resume.alignedLatex], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `resume-aligned-${resume.id}.tex`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex items-center space-x-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[600px]">
              <Skeleton className="h-full rounded-xl" />
              <Skeleton className="h-full rounded-xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Resume Not Found</h2>
            <p className="text-muted-foreground">The resume you are looking for doesn't exist or failed to load.</p>
            <Link href="/">
              <Button>Go Home</Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isProcessing = resume.status === "pending" || resume.status === "processing";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Top Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <Link href="/history">
                <Button variant="ghost" size="icon" className="rounded-full">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <div className="flex items-center space-x-3">
                  <h1 className="text-2xl font-bold font-display text-foreground">
                    Alignment Result #{resume.id}
                  </h1>
                  <StatusBadge status={resume.status} />
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Created {new Date(resume.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            {resume.status === "completed" && (
              <div className="flex items-center space-x-2">
                <Button variant="outline" onClick={handleCopy} className="rounded-xl">
                  {copied ? <CheckCircle className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copied ? "Copied" : "Copy LaTeX"}
                </Button>
                <Button onClick={handleDownload} className="rounded-xl shadow-lg shadow-primary/20">
                  <Download className="w-4 h-4 mr-2" />
                  Download .tex
                </Button>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-200px)] min-h-[600px]">
            
            {/* Feedback Sidebar - only show if we have feedback or processing */}
            <div className="lg:col-span-3 h-full flex flex-col gap-6 overflow-hidden">
               <Card className="flex-1 p-6 overflow-y-auto shadow-sm border-border/60 bg-card/50 backdrop-blur-sm">
                <h3 className="font-display font-bold text-lg mb-4 flex items-center">
                  <Sparkles className="w-4 h-4 mr-2 text-primary" />
                  AI Feedback
                </h3>
                
                {isProcessing ? (
                   <div className="space-y-4 animate-pulse">
                     <div className="h-4 bg-muted rounded w-3/4"></div>
                     <div className="h-4 bg-muted rounded w-1/2"></div>
                     <div className="h-4 bg-muted rounded w-5/6"></div>
                     <div className="mt-8 text-sm text-muted-foreground text-center">
                       <RefreshCw className="w-8 h-8 mx-auto mb-2 animate-spin text-primary/50" />
                       Analyzing your resume...
                     </div>
                   </div>
                ) : resume.feedback ? (
                  <div className="prose prose-sm prose-neutral dark:prose-invert">
                    <div className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {resume.feedback}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No feedback available.</p>
                )}
               </Card>

               {/* Original Job Description (Read-only reference) */}
               <Card className="flex-1 p-4 overflow-hidden flex flex-col shadow-sm border-border/60">
                 <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Target Job Description</h4>
                 <div className="flex-1 overflow-y-auto text-xs text-muted-foreground font-mono bg-muted/30 p-2 rounded-lg whitespace-pre-wrap">
                   {resume.jobDescription}
                 </div>
               </Card>
            </div>

            {/* Comparison View */}
            <div className="lg:col-span-9 grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              <div className="flex flex-col h-full">
                <Editor
                  label="Original LaTeX"
                  value={resume.originalLatex}
                  readOnly
                  className="flex-1 opacity-70 hover:opacity-100 transition-opacity"
                />
              </div>

              <div className="flex flex-col h-full relative">
                {isProcessing && (
                  <div className="absolute inset-0 z-10 bg-background/50 backdrop-blur-sm flex items-center justify-center rounded-xl border border-border">
                    <div className="text-center space-y-4">
                      <div className="relative w-20 h-20 mx-auto">
                        <div className="absolute inset-0 rounded-full border-4 border-muted"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
                      </div>
                      <h3 className="text-xl font-bold font-display">Optimizing Resume</h3>
                      <p className="text-muted-foreground max-w-xs mx-auto">
                        Our AI is tailoring your content to the job description. This usually takes about 10-20 seconds.
                      </p>
                    </div>
                  </div>
                )}
                
                <Editor
                  label="Aligned Version"
                  value={resume.alignedLatex || ""}
                  readOnly
                  className={cn(
                    "flex-1 border-2 transition-colors duration-300", 
                    resume.status === "completed" ? "border-primary/50 shadow-lg shadow-primary/5" : "border-border"
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
