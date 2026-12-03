"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type FaqAccordionItemProps = {
  question: string;
  answer: string;
  /** Extra content under the answer (e.g. a link), rendered on the server. */
  children?: ReactNode;
};

/**
 * One FAQ entry: the question is an <h3> with the accordion button inside, and the
 * answer is always in the HTML (only `hidden` while closed) so crawlers and the
 * FAQPage JSON-LD see the same text.
 */
export function FaqAccordionItem({ question, answer, children }: FaqAccordionItemProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <div className="border border-white/20 bg-white/30 p-5 sm:p-6" style={{ borderRadius: 4 }}>
      <h3 className="text-lg font-semibold text-slate-950">
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
        >
          {question}
          <ChevronDown
            className={`h-5 w-5 shrink-0 transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open}>
        <p className="mt-4 text-base leading-snug text-black">{answer}</p>
        {children}
      </div>
    </div>
  );
}
