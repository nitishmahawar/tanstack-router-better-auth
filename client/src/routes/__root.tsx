import {
  Outlet,
  createRootRouteWithContext,
  redirect,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import TanStackQueryLayout from "../integrations/tanstack-query/layout.tsx";
import type { QueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner.tsx";
import { authClient } from "@/lib/auth-client.ts";
import { Spinner } from "@/components/spinner.tsx";

interface MyRouterContext {
  queryClient: QueryClient;
}

const authRoutes = ["/login", "/register", "/forgot-password"];

export const Route = createRootRouteWithContext<MyRouterContext>()({
  beforeLoad: async ({ location }) => {
    const { data } = await authClient.getSession();

    if (!data && !authRoutes.includes(location.pathname)) {
      throw redirect({
        to: "/login",
      });
    }

    if (data && authRoutes.includes(location.pathname)) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: () => (
    <>
      <main className="bg-background text-foreground">
        <Outlet />
        <Toaster richColors />
      </main>
      <TanStackRouterDevtools />
      <TanStackQueryLayout />
    </>
  ),
  pendingComponent: () => (
    <div className="h-svh flex items-center justify-center">
      <Spinner />
    </div>
  ),
});
