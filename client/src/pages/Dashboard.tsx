import { useAuth } from "../context/useAuth";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Hello, {user?.name}</h1>
      <p className="mt-2 text-slate-600">
        You are logged in as a <span className="font-medium">{user?.role}</span>.
      </p>
    </div>
  );
}