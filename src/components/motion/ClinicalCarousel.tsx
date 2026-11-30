"use client";

import React, { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface ClinicalCarouselProps {
  /** Nombre accesible del carrusel. */
  label: string;
  children: React.ReactNode;
  className?: string;
  slideClassName?: string;
}

/**
 * Cinta horizontal (Embla) para recorrer pacientes o citas sin perder
 * el contexto de la página. Las flechas desaparecen cuando no hay más
 * desplazamiento.
 */
export const ClinicalCarousel: React.FC<ClinicalCarouselProps> = ({
  label,
  children,
  className,
  slideClassName,
}) => {
  const slides = React.Children.toArray(children).filter(Boolean);
  const [emblaRef, embla] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: false,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!embla) return;

    const onSelect = () => {
      setCanPrev(embla.canScrollPrev());
      setCanNext(embla.canScrollNext());
      setSelected(embla.selectedScrollSnap());
    };

    embla.on("select", onSelect);
    embla.on("reInit", onSelect);
    const frame = requestAnimationFrame(onSelect);

    return () => {
      cancelAnimationFrame(frame);
      embla.off("select", onSelect);
      embla.off("reInit", onSelect);
    };
  }, [embla]);

  const scrollable = canPrev || canNext;

  return (
    <div className={cn("space-y-3", className)}>
        <div className="flex items-center justify-between gap-3">
          {scrollable ? (
            <p className="num text-[0.6875rem] font-medium text-text-tertiary">
              {selected + 1} / {slides.length}
            </p>
          ) : (
            <span />
          )}
        {scrollable && (
          <div className="flex items-center gap-1.5">
            <CarouselButton
              label="Anterior"
              disabled={!canPrev}
              onClick={() => embla?.scrollPrev()}
            >
              <ChevronLeft className="size-4" />
            </CarouselButton>
            <CarouselButton
              label="Siguiente"
              disabled={!canNext}
              onClick={() => embla?.scrollNext()}
            >
              <ChevronRight className="size-4" />
            </CarouselButton>
          </div>
        )}
      </div>

      <div
        ref={emblaRef}
        className="overflow-hidden"
        role="region"
        aria-roledescription="carrusel"
        aria-label={label}
      >
        <div className="flex touch-pan-y gap-3">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={cn(
                "min-w-0 flex-[0_0_min(100%,34rem)]",
                slideClassName
              )}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${slides.length}`}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

function CarouselButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-control border border-border bg-surface text-text-secondary transition-colors duration-150 hover:border-border-strong hover:text-heading disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
