import { Briefcase, Code, GraduationCap, Laptop, Server, Timer } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface CategoryFilter {
  type?: string;
  experience?: string;
  keyword?: string;
}

interface Category {
  label: string;
  description: string;
  filter: CategoryFilter;
  icon: LucideIcon;
  style: string;
}

const categories: Category[] = [
  { label: "Fresher jobs", description: "Roles open to new graduates", filter: { experience: "fresher" }, icon: GraduationCap, style: "bg-yellow-100 text-yellow-700" },
  { label: "Internships", description: "Learn on the job", filter: { type: "internship" }, icon: Timer, style: "bg-rose-100 text-rose-600" },
  { label: "Remote", description: "Work from anywhere", filter: { type: "remote" }, icon: Laptop, style: "bg-sky-100 text-sky-600" },
  { label: "Full-time", description: "Permanent positions", filter: { type: "full-time" }, icon: Briefcase, style: "bg-emerald-100 text-emerald-700" },
  { label: "Frontend", description: "React, Angular and more", filter: { keyword: "React" }, icon: Code, style: "bg-violet-100 text-violet-700" },
  { label: "Backend", description: "Node.js, Django and more", filter: { keyword: "Node" }, icon: Server, style: "bg-orange-100 text-orange-700" },
];

export default function CategoryCards({
  onSelect,
}: {
  onSelect: (filter: CategoryFilter) => void;
}) {
  return (
    <section className="mx-auto mt-16 max-w-6xl px-4">
      <h2 className="font-display text-3xl font-bold">Browse by category</h2>
      <p className="mt-1 text-ink/70">Jump straight to the kind of role you want.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(({ label, description, filter, icon: Icon, style }) => (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(filter)}
            className="flex items-center gap-4 rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style}`}>
              <Icon size={22} />
            </span>
            <span>
              <span className="block font-semibold">{label}</span>
              <span className="block text-sm text-ink/60">{description}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}