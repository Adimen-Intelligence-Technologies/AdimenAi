"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  BarChart3,
  BellRing,
  Bot,
  CircleCheck,
  Clock,
  Database,
  FileCheck,
  Handshake,
  Inbox,
  Mail,
  MessageSquare,
  Package,
  Receipt,
  Reply,
  ScanSearch,
  Send,
  ShoppingCart,
  Sparkles,
  TrendingDown,
  Truck,
  UserPlus,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { Wrapper } from "../Wrapper";
import { UseCaseCard, type UseCaseStep } from "./UseCaseCard";
import { highlight } from "./highlight";
import { revealClass } from "../home/useRevealOnce";

export function UseCasesSection() {
  const t = useTranslations("useCasesSection");
  // Iconos de los 3 pasos de cada proceso; los textos van en useCasesSection.items.N.steps
  const stepIcons: [LucideIcon, LucideIcon, LucideIcon][] = [
    [ShoppingCart, CircleCheck, Warehouse],
    [Receipt, FileCheck, Send],
    [Database, BarChart3, Mail],
    [Inbox, Sparkles, Reply],
    [UserPlus, Clock, Handshake],
    [Activity, ScanSearch, BellRing],
    [Package, TrendingDown, Truck],
    [MessageSquare, Bot, Users],
  ];
  const useCases = stepIcons.map((icons, index) => {
    const labels = t.raw(`items.${index}.steps`) as string[];
    return {
      title: t(`items.${index}.title`),
      description: t(`items.${index}.description`),
      steps: icons.map((icon, stepIndex) => ({ icon, label: labels[stepIndex] })) as [UseCaseStep, UseCaseStep, UseCaseStep],
    };
  });
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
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

  const fadeClass = revealClass(isVisible);

  return (
    <section id="automatizaciones" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-06.jpg')" }}
        >
        <div>
          <div ref={sectionRef} className="mx-auto max-w-3xl text-center">
            <div
              className={`mb-3 inline-flex items-center justify-center gap-2 text-lg font-semibold ${fadeClass}`}
              style={{ transitionDelay: "0.1s" }}
            >
             <Sparkles className="h-5 w-5 text-[#6C47FF]" />
              {t("badge")}
            </div>
            <h2
              className={`text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-balance ${fadeClass}`}
              style={{ transitionDelay: "0.2s" }}
            >
              {t.rich("title", { hl: highlight })}
            </h2>
            <p
              className={`mx-auto mt-4 max-w-2xl text-lg leading-tight sm:text-base tracking-tight ${fadeClass}`}
              style={{ transitionDelay: "0.3s" }}
            >
              {t("description")}
            </p>
          </div>

          <div className="mt-12 w-full overflow-x-auto pb-6 sm:pb-0 lg:overflow-visible">
            <div className="flex gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 sm:gap-5">
              {useCases.map((useCase, index) => (
                <div key={useCase.title} className="shrink-0 w-64 sm:w-72 lg:w-auto">
                  <UseCaseCard
                    index={index}
                    title={useCase.title}
                    description={useCase.description}
                    steps={useCase.steps}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </Wrapper>
    </section>
  );
}
