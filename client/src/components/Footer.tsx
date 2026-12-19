export default function Footer() {
  return (
    <footer className="mt-16 border-t border-lilac-300">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-ink/60 sm:flex-row">
        <p className="font-display text-lg font-bold text-ink">
          Job Portal<span className="text-rose-500">.</span>
        </p>
        <p>Built with React, TypeScript, Node.js and MongoDB</p>
      </div>
    </footer>
  );
}