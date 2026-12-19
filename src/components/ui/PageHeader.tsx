import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}

export default function PageHeader({ eyebrow, title, intro, children }: Props) {
  return (
    <header className="mb-8 max-w-3xl">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="mt-1 text-3xl text-brand sm:text-4xl">{title}</h1>
      {intro && <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
      {children}
    </header>
  );
}
