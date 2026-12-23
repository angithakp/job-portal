export default function JobCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl bg-white p-5 ring-1 ring-black/5">
      <div className="flex items-start justify-between">
        <div className="h-11 w-11 rounded-xl bg-lilac-100" />
        <div className="h-5 w-24 rounded-md bg-lilac-100" />
      </div>
      <div className="mt-4 h-5 w-3/4 rounded bg-lilac-100" />
      <div className="mt-2 h-4 w-1/2 rounded bg-lilac-100" />
      <div className="mt-4 h-4 w-2/5 rounded bg-lilac-100" />
      <div className="mt-5 h-10 w-full rounded-lg bg-lilac-100" />
    </div>
  );
}