import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md mx-auto shadow-xl rounded-2xl">
        <CardContent className="pt-6 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 mx-auto flex items-center justify-center">
            <AlertCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-display text-foreground">Page Not Found</h1>
            <p className="text-muted-foreground">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>

          <Link href="/">
            <Button size="lg" className="w-full rounded-xl">
              Return Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
