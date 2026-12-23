import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, User } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../services/errors";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { authInputClass } from "../utils/styles";

type RegisterRole = "candidate" | "recruiter";

const roles = [
  { value: "candidate", label: "Candidate", text: "I'm looking for jobs", icon: User },
  { value: "recruiter", label: "Recruiter", text: "I'm hiring", icon: Building2 },
] as const;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate" as RegisterRole,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = "mb-1 block text-sm font-medium text-ink/80";

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join as a candidate or a recruiter"
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-ink underline">
            Login
          </Link>
        </>
      }
    >
      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className={labelClass}>I am a</span>
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, label, text, icon: Icon }) => {
              const active = form.role === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setForm({ ...form, role: value })}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-ink bg-lilac-100 ring-2 ring-ink"
                      : "border-lilac-400 hover:border-ink"
                  }`}
                >
                  <Icon size={20} />
                  <span className="mt-2 block text-sm font-semibold">{label}</span>
                  <span className="block text-xs text-ink/60">{text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="name" className={labelClass}>Name</label>
          <input
            id="name"
            name="name"
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={authInputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={authInputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Password (min 6 characters)</label>
          <PasswordInput
            id="password"
            value={form.password}
            onChange={(password) => setForm({ ...form, password })}
            minLength={6}
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink/85 disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>
    </AuthLayout>
  );
}