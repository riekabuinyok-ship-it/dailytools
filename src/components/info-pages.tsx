"use client";
import { useState } from "react";
import { Button, Input, Label, Textarea } from "@/components/ui";

export function ContactForm() {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [subject, setSubject] = useState(""); const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle"); const [error, setError] = useState("");
  const submit = async () => {
    setStatus("sending"); setError("");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, subject, message }) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error ?? "Could not send your message. Please try again.");
      setStatus("done");
    } catch (e: any) { setStatus("error"); setError(e.message); }
  };
  if (status === "done") return <p className="rounded bg-secondary-container px-4 py-3 text-on-surface" role="status">Thank you — your message has been received. We will reply to {email} as soon as we can.</p>;
  return <div className="grid gap-3">
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="ct-name">Name *</Label><Input id="ct-name" value={name} onChange={e => setName(e.target.value)} required /></div>
      <div><Label htmlFor="ct-email">Email *</Label><Input id="ct-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
    </div>
    <div><Label htmlFor="ct-subject">Subject</Label><Input id="ct-subject" value={subject} onChange={e => setSubject(e.target.value)} /></div>
    <div><Label htmlFor="ct-message">Message *</Label><Textarea id="ct-message" rows={6} value={message} onChange={e => setMessage(e.target.value)} required /></div>
    {status === "error" && <p role="alert" className="rounded bg-tertiary-container px-4 py-3 text-sm text-on-surface">{error}</p>}
    <div><Button onClick={submit} disabled={status === "sending" || !name.trim() || !email.trim() || !message.trim()}>{status === "sending" ? "Sending…" : "Send message"}</Button></div>
  </div>;
}
