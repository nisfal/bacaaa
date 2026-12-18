"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { FourPointStar } from "@/components/ui/WayfarerIcons";

export function WayfarerHeroParallax({
  children,
  background,
  className,
}: {
  children: ReactNode;
  background: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);

  return (
    <section ref={ref} className={className}>
      {reduced ? (
        <div className="absolute inset-0 z-0">{background}</div>
      ) : (
        <motion.div
          style={{ scale: bgScale, y: bgY }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          {background}
        </motion.div>
      )}

      {reduced ? (
        <div className="wayfarer-gutter relative z-10 flex flex-1 flex-col justify-center py-16 lg:py-24">
          {children}
        </div>
      ) : (
        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="wayfarer-gutter relative z-10 flex flex-1 flex-col justify-center py-16 lg:py-24 will-change-transform"
        >
          {children}
        </motion.div>
      )}
    </section>
  );
}

export function WayfarerMarqueeBand({ items }: { items: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-18%"]);

  const content = (
    <div className="flex w-max items-center whitespace-nowrap font-display text-[clamp(44px,10.5vw,148px)] leading-[0.95] tracking-[-0.02em] text-[#1B1814]">
      {items.map((text, idx) => (
        <span key={idx} className="inline-flex items-center">
          <span>{text}</span>
          <FourPointStar
            size={28}
            className="mx-[0.24em] inline-block bg-[#A4461F]"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="overflow-hidden border-y border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] py-6 sm:py-8"
    >
      {reduced ? (
        <div className="wayfarer-gutter">{content}</div>
      ) : (
        <motion.div style={{ x }} className="will-change-transform">
          {content}
        </motion.div>
      )}
    </div>
  );
}
