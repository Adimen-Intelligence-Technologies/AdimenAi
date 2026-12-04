import type { ReactNode } from "react";
import { Wrapper } from "../Wrapper";

interface FormacionSectionProps {
  id?: string;
  background?: string;
  children: ReactNode;
}

/** Bloque de la página de formación: mismo marco y fondo que las secciones de la home */
export function FormacionSection({ id, background = "/background-05.jpg", children }: FormacionSectionProps) {
  return (
    <section id={id} className="scroll-mt-6 border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: `url('${background}')` }}
        >
          {children}
        </div>
      </Wrapper>
    </section>
  );
}
