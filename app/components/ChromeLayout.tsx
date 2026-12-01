"use client";

import { ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CookieBanner } from "@/app/components/ui/CookieBanner";
import { Footer } from "@/app/components/ui/Footer";
import { Header } from "@/app/components/ui/Header";
import { WebMcpTools } from "@/app/components/WebMcpTools";

interface ChromeLayoutProps {
  children: ReactNode;
}

export function ChromeLayout({ children }: ChromeLayoutProps) {
  const pathname = usePathname();
  const isStudioRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    // Al llegar desde otra página a una sección de la home (/#apps), bajar a ella
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) {
      target.scrollIntoView({ behavior: "instant" });
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  if (isStudioRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieBanner />
      <WebMcpTools />
    </>
  );
}
