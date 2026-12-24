import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Briefcase, CheckCircle2, Star, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import type { RecruiterStats } from "../types";

const formatDay = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

function StatCard({
  label,
  value,
  icon: Icon,
  style,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  style: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${style}`}>
        <Icon size={20} />
      </span>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      <p className="text-sm text-ink/60">{label}</p>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <h2 className="font-semibold">{title}</h2>
      <p className="text-sm text-ink/60">{subtitle}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default function Analytics() {
  const [stats, setStats] = useState<RecruiterStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<RecruiterStats>("/recruiter/stats")
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-4 py-8">
        <div className="h-8 w-48 rounded bg-lilac-100" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-lilac-100" />
          ))}
        </div>
        <div className="mt-6 h-72 rounded-2xl bg-lilac-100" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <p className="p-8 text-center text-red-600">{error || "Could not load analytics"}</p>
    );
  }

  const statusData = [
    { name: "Applied", value: stats.byStatus.applied, color: "#3b82f6" },
    { name: "Shortlisted", value: stats.byStatus.shortlisted, color: "#f59e0b" },
    { name: "Rejected", value: stats.byStatus.rejected, color: "#ef4444" },
    { name: "Hired", value: stats.byStatus.hired, color: "#22c55e" },
  ];

  // Two jobs can share a title, so number the repeats to keep the bar labels unique
  const seen = new Map<string, number>();
  const jobBars = stats.perJob.slice(0, 8).map((job) => {
    const count = (seen.get(job.title) ?? 0) + 1;
    seen.set(job.title, count);
    return {
      name: count > 1 ? `${job.title} (${count})` : job.title,
      applicants: job.applicants,
    };
  });

  const dailyData = stats.daily.map((d) => ({ label: formatDay(d.date), count: d.count }));
  const hasApplicants = stats.totals.applicants > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-ink">Analytics</h1>
      <p className="mt-1 text-sm text-ink/60">How your jobs and applicants are doing.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total applicants" value={stats.totals.applicants} icon={Users} style="bg-blue-100 text-blue-600" />
        <StatCard label="Open jobs" value={stats.totals.openJobs} icon={Briefcase} style="bg-emerald-100 text-emerald-700" />
        <StatCard label="Shortlisted" value={stats.byStatus.shortlisted} icon={Star} style="bg-amber-100 text-amber-700" />
        <StatCard label="Hired" value={stats.byStatus.hired} icon={CheckCircle2} style="bg-green-100 text-green-700" />
      </div>

      {!hasApplicants ? (
        <p className="mt-6 rounded-2xl bg-white p-10 text-center text-ink/60 ring-1 ring-black/5">
          No applications yet. Charts will appear once candidates start applying.
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <ChartCard title="Applicants by status" subtitle="Where everyone is in your pipeline">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Applicants per job" subtitle="Your most popular openings">
              <ResponsiveContainer width="100%" height={Math.max(220, jobBars.length * 46)}>
                <BarChart data={jobBars} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="applicants" name="Applicants" fill="#5b4b9e" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="mt-4">
            <ChartCard title="Applications over time" subtitle="New applications in the last 14 days">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={dailyData} margin={{ left: 0, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} domain={[0, (max: number) => Math.max(max, 3)]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name="Applications"
                    stroke="#0b1020"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}