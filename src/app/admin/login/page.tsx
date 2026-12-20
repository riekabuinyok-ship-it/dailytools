"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label } from "@/components/ui";
import { Logo } from "@/components/layout";
import { Icon } from "@/components/icon";
export default function AdminLoginPage() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const router = useRouter();
  const submit = async () => {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error ?? "Sign-in failed.");
      router.push("/admin"); router.refresh();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md px-gutter-md py-section-lg">
      <div className="mb-gutter-lg"><Logo /></div>
      <span className="font-mono text-label-sm uppercase text-primary">Protected area</span>
      <h1 className="mt-gutter-xs font-headline text-headline-md text-on-surface">Admin sign in</h1>
      <div className="panel mt-gutter-md p-gutter-lg">
        <div className="grid gap-gutter-md">
          <div><Label htmlFor="al-email">Email</Label><Input id="al-email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} /></div>
          <div><Label htmlFor="al-password">Password</Label><Input id="al-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} /></div>
        </div>
        {error && <p role="alert" className="mt-gutter-md rounded-sm border border-outline-variant bg-tertiary-container px-gutter-md py-3 font-body text-body-md text-on-tertiary-container">{error}</p>}
        <div className="mt-gutter-lg"><Button size="lg" onClick={submit} disabled={busy || !email.trim() || !password} className="w-full"><Icon name="lock" className="text-[18px]" /> {busy ? "Signing in…" : "Sign in"}</Button></div>
      </div>
      <p className="mt-gutter-md font-body text-body-sm text-on-surface-variant">Configure <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD_HASH</code> (or a seeded admin user) plus <code>AUTH_SECRET</code> — see the README.</p>
    </div>
  );
}
