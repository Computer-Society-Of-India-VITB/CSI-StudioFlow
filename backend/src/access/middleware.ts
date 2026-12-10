import { createMiddleware } from "hono/factory";
import { can } from "./permissions";
import type { Role, Permission } from "./permissions";

export type AuthUser = { id: string; email: string; role: Role };
export type AppEnv = { Variables: { user: AuthUser } };

export const requirePerm = (permission: Permission) =>
    createMiddleware<AppEnv>(async (c, next) => {
        const user = c.get("user");
        if (!user) return c.json({ error: "Not logged in" }, 401);
        if (!can(user.role, permission)) return c.json({ error: "Forbidden" }, 403);
        await next();
    });

