export type Role = "admin" | "design" | "media" | "viewer";
export type Permission = "event:view" | "event:manage" | "task:update_own" | "design:upload" |
    "design:view_all" | "design:view_approved" | "comment:create" |
    "approval:create" | "publication:create" | "user:manage";

export const Role_Permissions: Record<Role, Permission[]> = {
    admin: ["event:view", "event:manage", "task:update_own", "design:upload",
        "design:view_all", "design:view_approved", "comment:create",
        "approval:create", "publication:create", "user:manage"],
    design: ["event:view", "task:update_own", "design:upload", "design:view_all", "comment:create"],
    media: ["event:view", "design:view_approved", "publication:create"],
    viewer: ["event:view"],
};

export function can(role: Role | undefined, permission: Permission): boolean {
    if (!role) return false;
    return Role_Permissions[role].includes(permission);
}
