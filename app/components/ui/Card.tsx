"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { revealClass } from "../home/useRevealOnce";

interface CardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  index: number;
  variant?: "numeric" | "icon";
  /** Optional internal link shown at the bottom of the card (already locale-aware). */
  link?: { href: string; label: string };
}

export function Card({
  title,
  description,
  icon: Icon,
  index,
  variant = "numeric",
  link,
}: CardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const isIconVariant = variant === "icon";
  const iconWrapperClass = isIconVariant
    ? "flex h-12 w-12 items-center justify-center rounded-full bg-[#6C47FF] text-white"
    : "relative flex h-20 w-20 items-center justify-center bg-white/30 rounded text-[#6C47FF]";
  const iconClass = isIconVariant ? "h-5 w-5" : "h-8 w-8";
  const iconContainerClass = isIconVariant ? "mb-30 flex items-start justify-start" : "mb-6 flex items-center justify-center";
  const titleClass = isIconVariant ? "text-lg leading-tight" : "text-xl xl:text-lg leading-tight";
  const descriptionClass = isIconVariant ? "mt-2 text-sm leading-snug text-black" : "mt-2 text-sm leading-snug text-black";

  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`flex h-full flex-col justify-between border p-6 sm:p-7 ${revealClass(isVisible)}`}
      style={{
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: "rgba(255, 255, 255, 0.2)",
        backgroundColor: "rgba(255, 255, 255, 0.28)",
        borderRadius: 4,

        transitionDelay: `${index * 0.08}s`,
      }}
    >
      <div className={iconContainerClass}>
        <div className={iconWrapperClass}>
          <Icon className={iconClass} />
          {!isIconVariant && (
            <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#6C47FF] text-xs font-semibold text-white ">
              {index + 1}
            </span>
          )}
        </div>
      </div>
      <h3 className={`${titleClass} font-semibold text-slate-950 tracking-tight`}>{title}</h3>
      <p className={descriptionClass}>{description}</p>
      {link && (
        <Link
          href={link.href}
          className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#6C47FF] transition-colors duration-200 hover:text-[#1C1135]"
        >
          {link.label}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
