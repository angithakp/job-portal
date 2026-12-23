import type { ReactNode } from "react";
import { BadgeCheck, Sparkles } from "lucide-react";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const points = [
  "Search and filter open jobs",
  "Upload your resume once, apply anywhere",
  "Track every application's status",
];

export default function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <div className="px-4 py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-black/5 md:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-ink p-10 text-white md:flex">
          <Sparkles aria-hidden="true" className="absolute right-6 top-6 h-24 w-24 text-white/10" strokeWidth={1} />
          <p className="relative font-display text-2xl font-bold">
            Job Portal<span className="text-rose-400">.</span>
          </p>

          <div className="relative">
            <h2 className="font-display text-4xl font-bold leading-tight">
              Your next role is a few clicks away.
            </h2>
            <ul className="mt-6 space-y-3">
              {points.map((point) => (
                <li key={point} className="flex items-center gap-3 text-white/80">
                  <BadgeCheck size={20} className="shrink-0 text-lilac-300" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-sm text-white/50">Candidates and recruiters, one platform.</p>
        </div>

        <div className="p-6 sm:p-10">
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-ink/60">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-6 text-center text-sm text-ink/60">{footer}</div>
        </div>
      </div>
    </div>
  );
}