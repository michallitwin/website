"use client";

import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { Content } from "@/lib/content";
import { isPlaceholder } from "@/lib/placeholder";

type State = "idle" | "sending" | "sent" | "failed";

export function ContactForm({ form }: { form: Content["contact"]["form"] }) {
  const [state, setState] = useState<State>("idle");
  const connected = !isPlaceholder(form.endpoint);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!connected || state === "sending") return;
    const target = event.currentTarget;
    setState("sending");
    try {
      const response = await fetch(form.endpoint, { method: "POST", body: new FormData(target), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      target.reset();
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  const input = "mt-2 w-full border-b border-line bg-transparent py-2.5 text-[17px] outline-none transition-colors placeholder:text-muted/60 focus:border-violet";
  const field = (key: "name" | "email" | "subject", type: string, autoComplete?: string) => (
    <label className="eyebrow block text-[10px]">
      {form[key].label}
      <input name={key} type={type} required autoComplete={autoComplete} placeholder={form[key].placeholder} className={`${input} font-sans tracking-normal text-fg normal-case`} />
    </label>
  );
  const status = connected ? { idle: "", sending: "", sent: form.sent, failed: form.failed }[state] : form.notConnected;

  return (
    <form onSubmit={send} className="grid gap-8">
      <div className="grid gap-8 md:grid-cols-2 md:gap-6">
        {field("name", "text", "name")}
        {field("email", "email", "email")}
      </div>
      {field("subject", "text")}
      <label className="eyebrow block text-[10px]">
        {form.message.label}
        <textarea name="message" required rows={4} placeholder={form.message.placeholder} className={`${input} font-sans tracking-normal text-fg normal-case`} />
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={!connected || state === "sending"} className="inline-flex h-13 items-center gap-2 rounded-full bg-fg px-7 text-sm font-medium text-bg disabled:cursor-not-allowed disabled:opacity-50">
          {state === "sending" ? form.sending : form.submit}
          <ArrowRight size={15} aria-hidden />
        </button>
        <p role="status" className={`text-sm ${connected ? "text-muted" : "text-orange"}`}>{status}</p>
      </div>
    </form>
  );
}
