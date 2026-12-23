import { useState } from "react";
import { ChevronDown } from "lucide-react";

const items = [
  { q: "Do I need a resume to apply?", a: "Yes. Upload one PDF (up to 2 MB) on your profile page. It is attached automatically each time you apply." },
  { q: "Can I apply to the same job twice?", a: "No. Each job accepts one application per candidate, so you can't send duplicates." },
  { q: "How do I track my applications?", a: "Open My applications. Each one shows a status: applied, shortlisted, rejected or hired, updated by the recruiter." },
  { q: "How do I post a job as a recruiter?", a: "Register as a recruiter, create your company profile, then use Post a job. You can edit, close or delete jobs later from My jobs." },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto mt-16 max-w-3xl px-4">
      <h2 className="text-center font-display text-3xl font-bold">Frequently asked questions</h2>
      <div className="mt-6 space-y-3">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="rounded-2xl bg-white ring-1 ring-black/5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium"
              >
                {item.q}
                <ChevronDown
                  size={20}
                  className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isOpen && <p className="px-5 pb-4 text-sm text-ink/70">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}