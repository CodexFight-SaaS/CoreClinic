"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "../Sidebar";
import { Header } from "../Header";
import { BranchSettingsModal } from "../BranchSettingsModal";
import { AppBoot } from "../AppBoot";
import { RouteProgress, RouteTransition } from "../RouteTransition";
import { useSession } from "@/features/auth/context";
import { usePreference } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const router = useRouter();
  const { user, isReady } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = usePreference("sidebarCollapsed");
  const [isBranchOpen, setIsBranchOpen] = useState(false);

  const openBranchSettings = useCallback(() => setIsBranchOpen(true), []);
  const closeBranchSettings = useCallback(() => setIsBranchOpen(false), []);

  /* Sin sesión no hay espacio clínico: se regresa a la autenticación. */
  useEffect(() => {
    if (isReady && !user) router.replace("/login");
  }, [isReady, user, router]);

  if (!isReady || !user) return <AppBoot />;

  return (
    <div className="flex min-h-screen bg-canvas">
      <RouteProgress />

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed(!collapsed)}
        onOpenBranchSettings={openBranchSettings}
      />

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out-quint",
          collapsed ? "lg:pl-[4.5rem]" : "lg:pl-60"
        )}
      >
        <Header
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          onOpenBranchSettings={openBranchSettings}
        />

        <main className="mx-auto w-full max-w-[88rem] flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          <RouteTransition>{children}</RouteTransition>
        </main>
      </div>

      <BranchSettingsModal
        isOpen={isBranchOpen}
        onClose={closeBranchSettings}
      />
    </div>
  );
};
