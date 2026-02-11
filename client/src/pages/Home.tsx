import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateResume } from "@/hooks/use-resumes";
import { Editor } from "@/components/Editor";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Header } from "@/components/Header";
import { motion } from "framer-motion";

const DEFAULT_LATEX_PLACEHOLDER = `\\documentclass{article}
\\begin{document}
  \\section{Experience}
  \\textbf{Software Engineer} \\hfill 2020 -- Present
  \\begin{itemize}
    \\item Developed features for the main application...
  \\end{itemize}
\\end{document}`;

const JD_PLACEHOLDER = `We are looking for a Senior React Engineer with experience in:
- React Query and state management
- Performance optimization
- TypeScript and modern frontend tooling
- Creating accessible user interfaces`;

export default function Home() {
  const [, setLocation] = useLocation();
  const { mutateAsync: createResume, isPending, error } = useCreateResume();
  
  const [latex, setLatex] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const handleSubmit = async () => {
    if (!latex.trim() || !jobDescription.trim()) return;
    
    try {
      const result = await createResume({
        originalLatex: latex,
        jobDescription: jobDescription,
      });
      setLocation(`/resumes/${result.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const isValid = latex.trim().length > 0 && jobDescription.trim().length > 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto space-y-8"
        >
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-4xl md:text-5xl font-bold font-display tracking-tight text-foreground">
              Optimize your resume for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">any job</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Paste your LaTeX resume and a job description. We'll use AI to rewrite bullet points, highlight relevant skills, and improve ATS matching while preserving your formatting.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[600px]">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col h-full"
            >
              <Editor
                label="Your LaTeX Resume"
                language="latex"
                value={latex}
                onChange={(val) => setLatex(val || "")}
                placeholder={DEFAULT_LATEX_PLACEHOLDER}
                className="flex-1 shadow-md hover:shadow-lg transition-shadow duration-300"
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col h-full"
            >
              <Editor
                label="Job Description"
                language="plaintext"
                value={jobDescription}
                onChange={(val) => setJobDescription(val || "")}
                placeholder={JD_PLACEHOLDER}
                className="flex-1 shadow-md hover:shadow-lg transition-shadow duration-300 border-l-4 border-l-primary/20"
              />
            </motion.div>
          </div>

          {error && (
            <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error.message}</AlertDescription>
            </Alert>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex justify-center pt-4"
          >
            <Button
              size="lg"
              disabled={!isValid || isPending}
              onClick={handleSubmit}
              className="
                h-14 px-8 rounded-2xl text-lg font-semibold shadow-xl shadow-primary/20
                bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90
                hover:scale-105 active:scale-95 transition-all duration-300
              "
            >
              {isPending ? (
                <>
                  <Sparkles className="w-5 h-5 mr-2 animate-pulse" />
                  Optimizing with AI...
                </>
              ) : (
                <>
                  Generate Aligned Resume
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
