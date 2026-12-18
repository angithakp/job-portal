import type { ApplicationStatus } from "../types";

const styles: Record<ApplicationStatus, string> = {
  applied: "bg-blue-50 text-blue-700",
  shortlisted: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
  hired: "bg-green-50 text-green-700",
};

export default function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}