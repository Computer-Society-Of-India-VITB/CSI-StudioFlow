import { Monitor, Moon, ShieldCheck, Sun } from 'lucide-react';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useRole } from '@/hooks/useAuth';
import { useTheme, type ThemeMode } from '@/hooks/useTheme';
import { ROLE_LABELS } from '@/lib/status';
import { cn, getInitials } from '@/lib/utils';

export function SettingsPage() {
  const { user, isMockMode } = useAuth();
  const { isAdmin } = useRole();
  const { theme, setTheme } = useTheme();

  const themes: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <PageTransition>
      <div className="space-y-6 max-w-3xl">
        <PageHeader
          title="Settings"
          description="Manage your CSI StudioFlow display preferences, profile information, and workspace configuration."
        />

        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle>Profile & Session</CardTitle>
            <CardDescription>
              Identity and role are resolved server-side via Google OAuth and httpOnly session cookies.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback seed={user?.id ?? user?.name} className="text-sm">{getInitials(user?.name ?? 'CS')}</AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-semibold">{user?.name}</span>
                  <Badge variant="subtle">{user ? ROLE_LABELS[user.role] : 'Guest'}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 pt-2">
              <div className="space-y-1.5">
                <Label>Display Name</Label>
                <Input value={user?.name ?? ''} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Chapter Title</Label>
                <Input value={user?.title ?? 'Chapter Member'} disabled />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Both light and dark themes share CSI StudioFlow&apos;s layered Midnight Graphite &amp; Warm Stone palette.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {themes.map((item) => {
                const Icon = item.icon;
                const active = theme === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setTheme(item.value)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-lg border p-4 text-sm font-medium transition-all',
                      active
                        ? 'border-foreground/40 bg-muted text-foreground shadow-sm ring-1 ring-foreground/15'
                        : 'bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Organization Settings Placeholder (Admin) */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Workspace Integrations</CardTitle>
              <Badge variant="outline" className="font-mono text-[11px]">
                {isMockMode ? 'Mock Mode' : 'Live API'}
              </Badge>
            </div>
            <CardDescription>
              Backend-managed integrations (Google Drive root folder, Resend email digests, and OAuth domain allowlist).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-start gap-3 rounded-md border bg-muted/30 p-3.5">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-foreground">
                  {isAdmin ? 'Admin Organization Controls (Phase 2)' : 'Managed by Chapter Administrators'}
                </p>
                <p className="text-xs leading-relaxed">
                  Google Drive storage permissions, Resend notification templates, and Cloudflare Workers environment
                  secrets live strictly on the backend. This panel will bind to organization settings endpoints once
                  provisioned.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
