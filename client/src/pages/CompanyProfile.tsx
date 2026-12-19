import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import api from "../services/api";
import { getErrorMessage } from "../services/errors";
import type { Company } from "../types";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const labelClass = "mb-1 block text-sm font-medium text-slate-700";

export default function CompanyProfile() {
  const [form, setForm] = useState({ name: "", description: "", website: "", location: "" });
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api
      .get<Company>("/company/me")
      .then(({ data }) => {
        setForm({
          name: data.name,
          description: data.description ?? "",
          website: data.website ?? "",
          location: data.location,
        });
        setExists(true);
      })
      .catch((err) => {
        // 404 just means the recruiter has no company yet
        if (axios.isAxiosError(err) && err.response?.status === 404) return;
        setMessage({ ok: false, text: getErrorMessage(err) });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      if (exists) {
        await api.put("/company/me", form);
      } else {
        await api.post("/company", form);
        setExists(true);
      }
      setMessage({ ok: true, text: "Company saved" });
    } catch (err) {
      setMessage({ ok: false, text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Company profile</h1>
      <p className="mt-1 text-sm text-slate-500">
        {exists
          ? "This is shown to candidates on your job posts."
          : "Create your company profile before posting jobs."}
      </p>

      {message && (
        <p
          className={`mt-4 rounded-lg px-3 py-2 text-sm ${
            message.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
          }`}
        >
          {message.text}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="name" className={labelClass}>Company name</label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
        </div>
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
          <label htmlFor="website" className={labelClass}>Website (optional)</label>
          <input
            id="website"
            name="website"
            type="url"
            placeholder="https://example.com"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="description" className={labelClass}>About the company</label>
          <textarea
            id="description"
            name="description"
            required
            minLength={10}
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-6 py-2 font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {saving ? "Saving..." : exists ? "Save changes" : "Create company"}
        </button>
      </form>
    </div>
  );
}