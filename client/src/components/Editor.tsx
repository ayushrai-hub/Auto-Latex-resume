import MonacoEditor from "@monaco-editor/react";
import { cn } from "@/lib/utils";

interface EditorProps {
  value: string;
  onChange?: (value: string | undefined) => void;
  language?: string;
  readOnly?: boolean;
  className?: string;
  label?: string;
  placeholder?: string;
}

export function Editor({ 
  value, 
  onChange, 
  language = "latex", 
  readOnly = false,
  className,
  label,
  placeholder 
}: EditorProps) {
  return (
    <div className={cn("flex flex-col h-full rounded-xl overflow-hidden border border-border bg-card shadow-sm", className)}>
      {label && (
        <div className="px-4 py-2 border-b border-border bg-muted/30 flex items-center justify-between">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider font-display">{label}</span>
          <span className="text-xs text-muted-foreground/60 font-mono">{language}</span>
        </div>
      )}
      <div className="flex-1 min-h-[200px] relative code-editor-container">
        {!value && placeholder && !readOnly && (
           <div className="absolute inset-0 p-4 pointer-events-none text-muted-foreground/40 font-mono text-sm">
             {placeholder}
           </div>
        )}
        <MonacoEditor
          height="100%"
          language={language}
          value={value}
          onChange={onChange}
          theme="vs-light" // We could support dark mode toggle here
          options={{
            minimap: { enabled: false },
            readOnly,
            scrollBeyondLastLine: false,
            fontSize: 14,
            fontFamily: "'JetBrains Mono', monospace",
            wordWrap: "on",
            lineNumbers: "off",
            folding: false,
            padding: { top: 16, bottom: 16 },
            renderLineHighlight: "none",
          }}
          className="py-2"
        />
      </div>
    </div>
  );
}
