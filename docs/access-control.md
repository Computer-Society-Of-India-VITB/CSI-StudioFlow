# Access Control (Work in Progress)

Role-based access control for the CSI Design & Media Management System.

## Roles
Role names match the frontend (`UserRole`): `admin`, `design_team`, `media_team`, `reviewer`.

## Permissions
| Action | Admin | Design team | Media team | Reviewer |
|---|---|---|---|---|
| View events/calendar | ✅ | ✅ | ✅ | ✅ |
| Create/edit events | ✅ | ❌ | ❌ | ❌ |
| Create/assign tasks | ✅ | ❌ | ❌ | ❌ |
| Update own tasks | ✅ | ✅ | ❌ | ❌ |
| Upload designs | ✅ | ✅ | ❌ | ❌ |
| View designs | All | All | Approved only | All |
| Comment | ✅ | ✅ | ❌ | ✅ |
| Approve / request changes | ✅ (not own work) | ❌ | ❌ | ✅ (not own work) |
| Record publication | ✅ | ❌ | ✅ | ❌ |
| View activity log | ✅ | ❌ | ❌ | ❌ |
| Manage team/roles | ✅ | ❌ | ❌ | ❌ |

## Done
- Role and permission map with can() check (backend/src/access/permissions.ts)
- Unknown or missing roles are denied by default

## Next
- users and audit_logs tables
- Google login verification
- Hono middleware on routes
- Backend-only rules: own tasks only, no self-approval, media sees approved designs only