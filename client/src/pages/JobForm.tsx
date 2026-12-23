import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import type { ExperienceLevel, Job, JobType } from "../types";

const inputClass =
  "w-full rounded-lg border border-lilac-400 px-3 py-2 text-sm outline-none focus:border-ink focus:ring-2 focus:ring-lilac-300";
const labelClass = "mb-1 block text-sm font-medium text-ink/80";

export default function JobForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    skills: "",
    location: "",
    jobType: "full-time" as JobType,
    experienceLevel: "fresher" as ExperienceLevel,
    salaryMin: "",
    salaryMax: "",
    deadline: "",
    status: "open" as "open" | "closed",
  });
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    api
      .get<Job>(`/jobs/${id}`)
      .then(({ data }) => {
        setForm({
          title: data.title,
          description: data.description,
          skills: data.skills.join(", "),
          location: data.location,
          jobType: data.jobType,
          experienceLevel: data.experienceLevel,
          salaryMin: data.salaryMin?.toString() ?? "",
          salaryMax: data.salaryMax?.toString() ?? "",
          deadline: data.deadline ? data.deadline.slice(0, 10) : "",
          status: data.status,
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.salaryMin && form.salaryMax && Number(form.salaryMin) > Number(form.salaryMax)) {
      setError("Minimum salary cannot be greater than maximum salary");
      return;
    }

    const payload: Record<string, unknown> = {
      title: form.title.trim(),
      description: form.description.trim(),
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      location: form.location.trim(),
      jobType: form.jobType,
      experienceLevel: form.experienceLevel,
    };
    if (form.salaryMin) payload.salaryMin = Number(form.salaryMin);
    if (form.salaryMax) payload.salaryMax = Number(form.salaryMax);
    if (form.deadline) payload.deadline = form.deadline;
    if (isEdit) payload.status = form.status;

    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/recruiter/jobs/${id}`, payload);
      } else {
        await api.post("/recruiter/jobs", payload);
      }
      navigate("/recruiter/jobs");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="p-8 text-center text-ink/60">Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/recruiter/jobs" className="text-sm text-lilac-600 hover:underline">
        ← Back to my jobs
      </Link>
      <h1 className="mt-3 font-display text-3xl font-bold text-ink">
        {isEdit ? "Edit job" : "Post a job"}
      </h1>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}{" "}
          {error.toLowerCase().includes("company") && (
            <Link to="/company" className="font-medium underline">
              Go to company profile
            </Link>
          )}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl bg-white ring-1 ring-black/5 p-6 shadow-sm">
        <div>
          <label htmlFor="title" className={labelClass}>Job title</label>
          <input
            id="title"
            name="title"
            required
            minLength={3}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>Description</label>
          <textarea
            id="description"
            name="description"
            required
            minLength={20}
            rows={6}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="skills" className={labelClass}>Skills (comma separated)</label>
          <input
            id="skills"
            name="skills"
            placeholder="React, TypeScript, Tailwind CSS"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="location" className={labelClass}>Location</label>
            <input
              id="location"
              name="location"
              required
              minLength={2}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="deadline" className={labelClass}>Apply by (optional)</label>
            <input
              id="deadline"
              name="deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="jobType" className={labelClass}>Job type</label>
            <select
              id="jobType"
              name="jobType"
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value as JobType })}
              className={inputClass}
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </select>
          </div>
          <div>
            <label htmlFor="experienceLevel" className={labelClass}>Experience level</label>
            <select
              id="experienceLevel"
              name="experienceLevel"
              value={form.experienceLevel}
              onChange={(e) =>
                setForm({ ...form, experienceLevel: e.target.value as ExperienceLevel })
              }
              className={inputClass}
            >
              <option value="fresher">Fresher</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
            </select>
          </div>
          <div>
            <label htmlFor="salaryMin" className={labelClass}>Minimum salary (₹/year)</label>
            <input
              id="salaryMin"
              name="salaryMin"
              type="number"
              min="0"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="salaryMax" className={labelClass}>Maximum salary (₹/year)</label>
            <input
              id="salaryMax"
              name="salaryMax"
              type="number"
              min="0"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        {isEdit && (
          <div>
            <label htmlFor="status" className={labelClass}>Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "open" | "closed" })}
              className={inputClass}
            >
              <option value="open">Open (accepting applications)</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-ink px-6 py-2 font-medium text-white hover:bg-ink/85 disabled:opacity-60"
        >
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Post job"}
        </button>
      </form>
    </div>
  );
}