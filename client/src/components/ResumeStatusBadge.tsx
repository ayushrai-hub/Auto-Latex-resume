import { Resume } from "@shared/schema";
import { Loader2, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  status: Resume["status"];
  className?: string;
}

export function ResumeStatusBadge({ status, className }: Props) {
  const styles = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
    processing: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
    completed: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
    failed: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  };

  const icons = {
    pending: <Clock className="w-3.5 h-3.5 mr-1.5" />,
    processing: <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />,
    completed: <CheckCircle className="w-3.5 h-3.5 mr-1.5" />,
    failed: <AlertCircle className="w-3.5 h-3.5 mr-1.5" />,
  };

  const labels = {
    pending: "In Queue",
    processing: "Aligning...",
    completed: "Ready",
    failed: "Failed",
  };

  const currentStatus = status as keyof typeof styles;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border",
        styles[currentStatus] || styles.pending,
        className
      )}
    >
      {icons[currentStatus] || icons.pending}
      {labels[currentStatus] || labels.pending}
    </span>
  );
}
