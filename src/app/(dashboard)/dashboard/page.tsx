"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppBoot } from "@/components/layout";
import { useSession } from "@/features/auth/context";
import { getHomeRouteForRole } from "@/features/auth/services/authService";

/** Punto de entrada neutro: envía a cada perfil a su espacio de trabajo. */
export default function DashboardPage() {
  const router = useRouter();
  const { user, isReady } = useSession();

  useEffect(() => {
    if (!isReady) return;
    router.replace(user ? getHomeRouteForRole(user.role) : "/login");
  }, [isReady, user, router]);

  return <AppBoot message="Abriendo su espacio de trabajo…" />;
}
