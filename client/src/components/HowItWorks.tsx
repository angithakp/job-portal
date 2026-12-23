import { Search, Send, UserPlus } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Create your profile", text: "Register, add your skills and upload your resume once." },
  { icon: Search, title: "Find the right job", text: "Search by title, skill, location and experience level." },
  { icon: Send, title: "Apply and track", text: "Apply in one click and follow your status in My applications." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto mt-16 max-w-6xl px-4">
      <h2 className="font-display text-3xl font-bold">How it works</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <div key={title} className="relative rounded-2xl bg-lilac-100 p-6">
            <span className="absolute right-5 top-4 font-display text-5xl font-bold text-lilac-300">
              {i + 1}
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-white">
              <Icon size={20} />
            </span>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-ink/70">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}