import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, Variants } from 'motion/react';
import { LOGIN_SLIDES } from '../data/loginSlides';
import { MEDIA_ASSETS } from '../data/clinicalSeed';
import { CLINICAL_EASE } from './MotionPrimitives';
import { SmartImage } from './SmartImage';

const SLIDE_SECONDS = 5.5;
const COUNT = LOGIN_SLIDES.length;

const slideVariants: Variants = {
  enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0.4 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? '-35%' : '35%', opacity: 0 }),
};

/** Carrusel en bucle: avanza solo, se arrastra y se detiene al pasar el cursor o enfocarlo. */
export const LoginCarousel: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [{ index, direction }, setPosition] = useState({ index: 0, direction: 1 });
  const [paused, setPaused] = useState(Boolean(reduceMotion));
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const running = !paused && !hovered && !focused;
  const slide = LOGIN_SLIDES[index];

  const move = (step: number) =>
    setPosition((prev) => ({ index: (prev.index + step + COUNT) % COUNT, direction: step }));

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) move(1);
    }, SLIDE_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [running, index]);

  // Adelanta la siguiente foto, salvo que este carrusel esté oculto por el tamaño de pantalla.
  useEffect(() => {
    if (!rootRef.current?.offsetParent) return;
    new Image().src = LOGIN_SLIDES[(index + 1) % COUNT].src;
  }, [index]);

  return (
    <section
      ref={rootRef}
      aria-roledescription="carrusel"
      aria-label="Áreas que cubre CoreClinic"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      className={`relative overflow-hidden rounded-[12px] bg-brand-raised text-white ${className}`}
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={slide.id}
          role="group"
          aria-roledescription="diapositiva"
          aria-label={`${index + 1} de ${COUNT}: ${slide.title}`}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.8, ease: CLINICAL_EASE }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 50 || Math.abs(info.velocity.x) > 400) {
              move(info.offset.x < 0 ? 1 : -1);
            }
          }}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          <motion.div
            initial={{ scale: 1 }}
            animate={{ scale: reduceMotion ? 1 : 1.07 }}
            transition={{ duration: SLIDE_SECONDS + 1.5, ease: 'linear' }}
            className="absolute inset-0 pointer-events-none"
          >
            <SmartImage
              src={slide.src}
              fallbackSrc={MEDIA_ASSETS.hospitalLobbyFallback}
              alt={slide.alt}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 pt-20 px-4 pb-2.5 bg-gradient-to-t from-black/85 via-black/65 via-55% to-transparent pointer-events-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: CLINICAL_EASE }}
          >
            <p className="font-headline text-[17px] font-bold leading-tight">{slide.title}</p>
            <p className="font-body text-[11px] text-white/80 mt-0.5">
              Foto de{' '}
              <a
                href={slide.link}
                target="_blank"
                rel="noreferrer"
                className="pointer-events-auto underline underline-offset-2 hover:text-white"
              >
                {slide.author} en Unsplash
              </a>
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between mt-1 pointer-events-auto">
          <div className="flex items-center gap-1.5">
            {LOGIN_SLIDES.map((item, i) => {
              const active = i === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Ver ${item.title}`}
                  aria-current={active}
                  onClick={() => setPosition({ index: i, direction: i >= index ? 1 : -1 })}
                  className="h-8 flex items-center"
                >
                  <span
                    className={`relative block h-1.5 rounded-full bg-white/40 overflow-hidden transition-[width] duration-300 ${
                      active ? 'w-9' : 'w-6 hover:bg-white/70'
                    }`}
                  >
                    {active && (
                      <motion.span
                        key={String(running)}
                        initial={{ scaleX: running ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: running ? SLIDE_SECONDS : 0, ease: 'linear' }}
                        className="absolute inset-0 origin-left rounded-full bg-white"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center -mr-2">
            {[
              { id: 'prev', label: 'Foto anterior', icon: 'chevron_left', action: () => move(-1) },
              {
                id: 'toggle',
                label: paused ? 'Reanudar carrusel' : 'Pausar carrusel',
                icon: paused ? 'play_arrow' : 'pause',
                action: () => setPaused((v) => !v),
              },
              { id: 'next', label: 'Foto siguiente', icon: 'chevron_right', action: () => move(1) },
            ].map((control) => (
              <button
                key={control.id}
                type="button"
                aria-label={control.label}
                onClick={control.action}
                className="size-8 inline-flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
                  {control.icon}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
