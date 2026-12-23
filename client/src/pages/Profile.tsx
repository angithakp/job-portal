import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import type { CandidateProfile } from "../types";

interface EducationRow {
  degree: string;
  institute: string;
  year: string;
}
interface ExperienceRow {
  title: string;
  company: string;
  years: string;
}

const inputClass =
  "w-full rounded-lg border border-lilac-400 px-3 py-2 text-sm outline-none focus:border-ink focus:ring-2 focus:ring-lilac-300";
const labelClass = "mb-1 block text-sm font-medium text-ink/80";
const MAX_SIZE = 2 * 1024 * 1024;

export default function Profile() {
  const [form, setForm] = useState({ phone: "", location: "", headline: "", skills: "" });
  const [education, setEducation] = useState<EducationRow[]>([]);
  const [experience, setExperience] = useState<ExperienceRow[]>([]);
  const [resumeUrl, setResumeUrl] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api
      .get<CandidateProfile>("/candidate/profile")
      .then(({ data }) => {
        setForm({
          phone: data.phone ?? "",
          location: data.location ?? "",
          headline: data.headline ?? "",
          skills: data.skills.join(", "),
        });
        setEducation(
          data.education.map((e) => ({
            degree: e.degree,
            institute: e.institute,
            year: e.year?.toString() ?? "",
          }))
        );
        setExperience(
          data.experience.map((e) => ({
            title: e.title,
            company: e.company,
            years: e.years?.toString() ?? "",
          }))
        );
        setResumeUrl(data.resumeUrl);
      })
      .catch((err) => setMessage({ ok: false, text: getErrorMessage(err) }))
      .finally(() => setLoading(false));
  }, []);

  const updateEducation = (i: number, field: keyof EducationRow, value: string) =>
    setEducation((rows) => rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));

  const updateExperience = (i: number, field: keyof ExperienceRow, value: string) =>
    setExperience((rows) => rows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);

    // Only send filled-in values, because the API rejects empty strings
    const payload: Partial<CandidateProfile> = {
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      education: education
        .filter((r) => r.degree.trim() && r.institute.trim())
        .map((r) => ({
          degree: r.degree.trim(),
          institute: r.institute.trim(),
          ...(r.year ? { year: Number(r.year) } : {}),
        })),
      experience: experience
        .filter((r) => r.title.trim() && r.company.trim())
        .map((r) => ({
          title: r.title.trim(),
          company: r.company.trim(),
          ...(r.years ? { years: Number(r.years) } : {}),
        })),
    };
    if (form.phone.trim()) payload.phone = form.phone.trim();
    if (form.location.trim()) payload.location = form.location.trim();
    if (form.headline.trim()) payload.headline = form.headline.trim();

    try {
      await api.put("/candidate/profile", payload);
      setMessage({ ok: true, text: "Profile saved" });
    } catch (err) {
      setMessage({ ok: false, text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleResume = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the user pick the same file again
    if (!file) return;

    if (file.type !== "application/pdf") {
      setMessage({ ok: false, text: "Only PDF files are allowed" });
      return;
    }
    if (file.size > MAX_SIZE) {
      setMessage({ ok: false, text: "File is too large (maximum 2 MB)" });
      return;
    }

    const data = new FormData();
    data.append("resume", file);

    setMessage(null);
    setUploading(true);
    try {
      const res = await api.post<{ resumeUrl: string }>("/candidate/resume", data);
      setResumeUrl(res.data.resumeUrl);
      setMessage({ ok: true, text: "Resume uploaded" });
    } catch (err) {
      setMessage({ ok: false, text: getErrorMessage(err) });
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p className="p-8 text-center text-ink/60">Loading...</p>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-ink">My profile</h1>

      {message && (
        <p
          className={`mt-4 rounded-lg px-3 py-2 text-sm ${
            message.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Resume */}
      <section className="mt-6 rounded-2xl bg-white ring-1 ring-black/5 p-6 shadow-sm">
        <h2 className="font-semibold text-ink">Resume</h2>
        <p className="mt-1 text-sm text-ink/60">
          PDF only, up to 2 MB. You need a resume to apply for jobs.
        </p>
        {resumeUrl ? (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm font-medium text-lilac-600 hover:underline"
          >
            View current resume
          </a>
        ) : (
          <p className="mt-3 text-sm text-amber-600">No resume uploaded yet</p>
        )}
        <div className="mt-3">
          <label
            htmlFor="resume"
            className="inline-block cursor-pointer rounded-lg border border-lilac-400 px-4 py-2 text-sm font-medium text-ink/80 hover:bg-slate-50"
          >
            {uploading ? "Uploading..." : resumeUrl ? "Replace resume" : "Upload resume"}
          </label>
          <input
            id="resume"
            name="resume"
            type="file"
            accept="application/pdf"
            onChange={handleResume}
            disabled={uploading}
            className="hidden"
          />
        </div>
      </section>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* Basic info */}
        <section className="rounded-2xl bg-white ring-1 ring-black/5 p-6 shadow-sm">
          <h2 className="font-semibold text-ink">About you</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="phone" className={labelClass}>Phone</label>
              <input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="location" className={labelClass}>Location</label>
              <input
                id="location"
                name="location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="headline" className={labelClass}>Headline</label>
              <input
                id="headline"
                name="headline"
                maxLength={120}
                placeholder="e.g. Aspiring Full Stack Developer"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="skills" className={labelClass}>Skills (comma separated)</label>
              <input
                id="skills"
                name="skills"
                placeholder="React, Node.js, MongoDB"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Education */}
        <section className="rounded-2xl bg-white ring-1 ring-black/5 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink">Education</h2>
            <button
              type="button"
              onClick={() => setEducation([...education, { degree: "", institute: "", year: "" }])}
              className="text-sm font-medium text-lilac-600"
            >
              + Add
            </button>
          </div>
          {education.length === 0 && (
            <p className="mt-3 text-sm text-ink/50">No education added</p>
          )}
          {education.map((row, i) => (
            <div key={i} className="mt-3 grid gap-3 md:grid-cols-[1fr_1.5fr_90px_auto]">
              <input
                aria-label="Degree"
                name={`degree-${i}`}
                placeholder="Degree"
                value={row.degree}
                onChange={(e) => updateEducation(i, "degree", e.target.value)}
                className={inputClass}
              />
              <input
                aria-label="Institute"
                name={`institute-${i}`}
                placeholder="Institute"
                value={row.institute}
                onChange={(e) => updateEducation(i, "institute", e.target.value)}
                className={inputClass}
              />
              <input
                aria-label="Year"
                name={`year-${i}`}
                type="number"
                placeholder="Year"
                value={row.year}
                onChange={(e) => updateEducation(i, "year", e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setEducation(education.filter((_, idx) => idx !== i))}
                className="text-sm text-red-500"
              >
                Remove
              </button>
            </div>
          ))}
        </section>

        {/* Experience */}
        <section className="rounded-2xl bg-white ring-1 ring-black/5 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink">Experience</h2>
            <button
              type="button"
              onClick={() => setExperience([...experience, { title: "", company: "", years: "" }])}
              className="text-sm font-medium text-lilac-600"
            >
              + Add
            </button>
          </div>
          {experience.length === 0 && (
            <p className="mt-3 text-sm text-ink/50">No experience added</p>
          )}
          {experience.map((row, i) => (
            <div key={i} className="mt-3 grid gap-3 md:grid-cols-[1fr_1.5fr_90px_auto]">
              <input
                aria-label="Job title"
                name={`title-${i}`}
                placeholder="Title"
                value={row.title}
                onChange={(e) => updateExperience(i, "title", e.target.value)}
                className={inputClass}
              />
              <input
                aria-label="Company"
                name={`company-${i}`}
                placeholder="Company"
                value={row.company}
                onChange={(e) => updateExperience(i, "company", e.target.value)}
                className={inputClass}
              />
              <input
                aria-label="Years"
                name={`years-${i}`}
                type="number"
                step="0.1"
                min="0"
                placeholder="Years"
                value={row.years}
                onChange={(e) => updateExperience(i, "years", e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setExperience(experience.filter((_, idx) => idx !== i))}
                className="text-sm text-red-500"
              >
                Remove
              </button>
            </div>
          ))}
        </section>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-ink px-6 py-2 font-medium text-white hover:bg-ink/85 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
}