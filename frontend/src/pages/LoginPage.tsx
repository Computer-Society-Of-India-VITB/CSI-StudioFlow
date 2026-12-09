import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';

export function LoginPage() {
  const { loginWithGoogle, isMockMode } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch {
      toast.error('Could not start Google sign-in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground font-display text-lg font-bold shadow-xs">
            CS
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl">CSI StudioFlow</CardTitle>
            <CardDescription>
              Content Calendar &amp; Design Management System
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <Button className="w-full h-10" onClick={handleLogin} disabled={submitting}>
            <span>{submitting ? 'Connecting...' : 'Continue with Google'}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="flex items-start gap-2.5 rounded-md border bg-muted/35 p-3 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>
              {isMockMode
                ? 'Mock API mode is active. Clicking sign-in restores the local preview session.'
                : 'Authentication is handled via Google OAuth 2.0 and httpOnly session cookies issued by the CSI StudioFlow API.'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
