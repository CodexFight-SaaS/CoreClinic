"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(component: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error(`${component} debe usarse dentro de <Tabs>.`);
  }
  return context;
}

export interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  defaultValue,
  value,
  onValueChange,
  children,
  className,
}) => {
  const [internalTab, setInternalTab] = useState(defaultValue);
  const activeTab = value !== undefined ? value : internalTab;

  const setActiveTab = useCallback(
    (next: string) => {
      if (value === undefined) setInternalTab(next);
      onValueChange?.(next);
    },
    [value, onValueChange]
  );

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={cn("w-full space-y-4", className)}>{children}</div>
    </TabsContext.Provider>
  );
};

export type TabsListProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Control segmentado con indicador deslizante: la pastilla viaja a la pestaña
 * elegida en lugar de aparecer de golpe, comunicando continuidad espacial.
 */
export const TabsList: React.FC<TabsListProps> = ({
  className,
  children,
  ...props
}) => {
  const { activeTab } = useTabs("TabsList");
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    ready: false,
  });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;

    const active = list.querySelector<HTMLElement>('[data-state="active"]');
    if (!active) {
      setIndicator((current) => ({ ...current, ready: false }));
      return;
    }

    setIndicator({
      left: active.offsetLeft,
      width: active.offsetWidth,
      ready: true,
    });
  }, []);

  useLayoutEffect(measure, [measure, activeTab, children]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    Array.from(list.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [measure, children]);

  return (
    <div
      ref={listRef}
      role="tablist"
      className={cn(
        "no-scrollbar relative inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-control border border-border bg-surface-sunken p-1",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "apple-pill-glide pointer-events-none absolute top-1 bottom-1 left-0 rounded-chip border border-border-subtle bg-surface shadow-e1",
          indicator.ready ? "opacity-100" : "opacity-0"
        )}
        style={{
          width: `${indicator.width}px`,
          transform: `translate3d(${indicator.left}px, 0, 0)`,
        }}
      />
      {children}
    </div>
  );
};

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  value,
  icon,
  badge,
  className,
  children,
  ...props
}) => {
  const { activeTab, setActiveTab } = useTabs("TabsTrigger");
  const isActive = activeTab === value;

  return (
    <button
      role="tab"
      type="button"
      aria-selected={isActive}
      data-state={isActive ? "active" : "inactive"}
      onClick={() => setActiveTab(value)}
      className={cn(
        "apple-press relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-chip px-3 py-1.5 text-xs font-semibold whitespace-nowrap select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
        isActive
          ? "text-primary-deep"
          : "text-text-secondary hover:text-text-primary",
        className
      )}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span>{children}</span>
      {badge && <span className="inline-flex shrink-0">{badge}</span>}
    </button>
  );
};

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export const TabsContent: React.FC<TabsContentProps> = ({
  value,
  className,
  children,
  ...props
}) => {
  const { activeTab } = useTabs("TabsContent");
  if (activeTab !== value) return null;

  return (
    <div
      role="tabpanel"
      /* La clave remonta el panel en cada cambio para reproducir la entrada. */
      key={value}
      className={cn("animate-fade-in-up focus:outline-none", className)}
      {...props}
    >
      {children}
    </div>
  );
};
