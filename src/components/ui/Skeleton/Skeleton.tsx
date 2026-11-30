import React from "react";
import { cn } from "@/lib/utils";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

/** Bloque de carga con barrido. Para contenido de forma conocida. */
export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => (
  <div
    aria-hidden="true"
    className={cn("skeleton h-4 rounded-chip", className)}
    {...props}
  />
);

/** Párrafo esqueleto con anchos irregulares (lectura más natural). */
export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className,
}) => {
  const widths = ["w-full", "w-11/12", "w-9/12", "w-10/12", "w-8/12"];
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn("h-3", widths[index % widths.length])}
        />
      ))}
    </div>
  );
};

/** Esqueleto de mosaico de indicador clínico. */
export const SkeletonStat: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      "space-y-3 rounded-card border border-border bg-surface p-4",
      className
    )}
  >
    <Skeleton className="h-2.5 w-24" />
    <Skeleton className="h-8 w-16" />
    <Skeleton className="h-2.5 w-32" />
  </div>
);

/** Esqueleto de lista de registros clínicos. */
export const SkeletonRows: React.FC<{ rows?: number; className?: string }> = ({
  rows = 4,
  className,
}) => (
  <div
    className={cn(
      "divide-y divide-border-subtle overflow-hidden rounded-card border border-border bg-surface",
      className
    )}
  >
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex items-center gap-4 p-4">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-2/5" />
          <Skeleton className="h-2.5 w-3/5" />
        </div>
        <Skeleton className="h-7 w-20 shrink-0 rounded-chip" />
      </div>
    ))}
  </div>
);

/** Esqueleto de tabla, respetando la rejilla de columnas. */
export const SkeletonTable: React.FC<{
  rows?: number;
  columns?: number;
  className?: string;
}> = ({ rows = 5, columns = 5, className }) => (
  <div
    className={cn(
      "overflow-hidden rounded-card border border-border bg-surface",
      className
    )}
  >
    <div
      className="grid gap-4 border-b border-border bg-surface-muted px-4 py-3"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: columns }).map((_, index) => (
        <Skeleton key={index} className="h-2.5 w-16" />
      ))}
    </div>
    <div className="divide-y divide-border-subtle">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid gap-4 px-4 py-3.5"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              className={cn("h-3", colIndex === 0 ? "w-11/12" : "w-3/5")}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);
