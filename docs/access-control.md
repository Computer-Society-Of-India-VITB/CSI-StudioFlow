# Access Control (Work in Progress)

Role-based access control for the CSI Design & Media Management System.

## Roles
Admin/Core, Design, Media, Viewer

## Permissions
| Action | Admin | Design | Media | Viewer |
|---|---|---|---|---|
| View events/calendar | ✅ | ✅ | ✅ | ✅ |
| Create/edit events | ✅ | ❌ | ❌ | ❌ |
| Update own tasks | ✅ | ✅ | ❌ | ❌ |
| Upload designs | ✅ | ✅ | ❌ | ❌ |
| View designs | All | All | Approved only | ❌ |
| Comment | ✅ | ✅ | ❌ | ❌ |
| Approve / request changes | ✅ (not own work) | ❌ | ❌ | ❌ |
| Record publication | ✅ | ❌ | ✅ | ❌ |
| Manage roles | ✅ | ❌ | ❌ | ❌ |

## Done
- Role and permission map with can() check (backend/src/access/permissions.ts)

## Next
- users and audit_logs tables
- Google login verification
- Hono middleware on routes
- Ownership, status and no-self-approval rules