import { useState } from 'react';
import { Shield, UserCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useRole } from '@/hooks/useAuth';
import { useToggleUserActive, useUpdateUserRole, useUsers } from '@/hooks/useQueries';
import { ROLE_LABELS } from '@/lib/status';
import { formatShortDate, getInitials } from '@/lib/utils';
import type { UserRole } from '@/types';

export function TeamManagementPage() {
  const { canManageTeam } = useRole();
  const { data: users = [], isLoading, isError, refetch } = useUsers();
  const updateRole = useUpdateUserRole();
  const toggleActive = useToggleUserActive();
  const [search, setSearch] = useState('');

  if (!canManageTeam) {
    return (
      <EmptyState
        icon={<Shield className="h-5 w-5" />}
        title="Admin Access Required"
        description="Team and role management is restricted to CSI StudioFlow administrators."
      />
    );
  }

  if (isLoading) return <PageLoadingState cards={3} />;
  if (isError) return <ErrorState title="Could not load team directory" onRetry={() => refetch()} />;

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      await updateRole.mutateAsync({ userId, role });
      toast.success(`Role updated to ${ROLE_LABELS[role]}`);
    } catch {
      toast.error('Failed to update member role');
    }
  };

  const handleActiveToggle = async (userId: string, active: boolean) => {
    try {
      await toggleActive.mutateAsync({ userId, active });
      toast.success(active ? 'Member reactivated' : 'Member deactivated');
    } catch {
      toast.error('Failed to update member status');
    }
  };

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Team Management"
          description="Assign CSI StudioFlow roles and manage authorized Google Workspace accounts."
          actions={
            <Badge variant="subtle" className="gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              {users.filter((u) => u.active).length} active members
            </Badge>
          }
        />

        <Card className="p-4">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members by name or email..."
            className="max-w-sm"
          />
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No matching team members"
            description="Adjust your search query or check authorized users in the backend."
          />
        ) : (
          <Card className="divide-y overflow-hidden">
            {filtered.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback seed={member.id}>{getInitials(member.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-semibold">{member.name}</span>
                      {!member.active && (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          Disabled
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {member.email} {member.title ? `· ${member.title}` : ''}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      Joined {formatShortDate(member.joinedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <Select
                    value={member.role}
                    onValueChange={(v) => handleRoleChange(member.id, v as UserRole)}
                  >
                    <SelectTrigger className="w-48 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                        <SelectItem key={role} value={role} className="text-xs">
                          {ROLE_LABELS[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center gap-2 min-w-[92px] justify-end">
                    <span className="text-xs font-medium text-muted-foreground">
                      {member.active ? 'Active' : 'Off'}
                    </span>
                    <Switch
                      checked={member.active}
                      onCheckedChange={(checked) => handleActiveToggle(member.id, checked)}
                      aria-label={`Toggle active status for ${member.name}`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
