"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { assetUrl } from "@/lib/assets";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useFormState<LoginState, FormData>(login, null);
  const [show, setShow] = useState(false);

  return (
    <main className="min-h-dvh grid lg:grid-cols-2">
      {/* Brand panel */}
      <section className="hidden lg:flex flex-col justify-between bg-brand text-paper p-12 xl:p-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={assetUrl("logo/pwlogo-white.png")} alt="Prettywell" className="h-10 w-auto self-start" />
        <div>
          <p className="eyebrow text-paper/75">Studio</p>
          <h2 className="mt-4 font-display text-5xl xl:text-6xl tracking-tight leading-[1.02] text-paper balance">
            Rak, pesanan, dan promo, <span className="italic font-light">satu tempat.</span>
          </h2>
        </div>
        <p className="text-sm text-paper/75">Diracik di Kediri, Jawa Timur.</p>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-6 py-16 bg-paper">
        <div className="w-full max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl("logo/pwlogo.png")} alt="Prettywell" className="h-9 w-auto lg:hidden" />
          <h1 className="mt-8 lg:mt-0 font-display text-4xl tracking-tight">Masuk ke Studio</h1>
          <p className="mt-2 text-sm text-ink-muted">Khusus tim Prettywell.</p>

          <form action={action} className="mt-10 space-y-6" noValidate={false}>
            <input type="hidden" name="next" value={next} />

            <div>
              <label htmlFor="username" className="eyebrow text-ink-soft block">
                Username
              </label>
              <input
                id="username"
                name="username"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                aria-invalid={state?.error ? true : undefined}
                aria-describedby={state?.error ? "login-error" : undefined}
                className="mt-1 h-12 w-full border-b border-ink/20 bg-transparent text-sm outline-none focus:border-brand transition-colors"
              />
            </div>

            <div>
              <label htmlFor="password" className="eyebrow text-ink-soft block">
                Password
              </label>
              <div className="mt-1 flex items-center border-b border-ink/20 focus-within:border-brand transition-colors">
                <input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  aria-invalid={state?.error ? true : undefined}
                  aria-describedby={state?.error ? "login-error" : undefined}
                  className="h-12 flex-1 min-w-0 bg-transparent text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
                  aria-pressed={show}
                  className="inline-flex h-11 w-11 items-center justify-center text-ink-soft hover:text-ink"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {state?.error && (
              <p id="login-error" role="alert" className="text-sm text-brand">
                {state.error}
              </p>
            )}

            <Submit />
          </form>
        </div>
      </section>
    </main>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-12 w-full inline-flex items-center justify-center gap-2 bg-brand text-paper text-sm font-medium hover:bg-brand-ink transition-colors disabled:opacity-70"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {pending ? "Memeriksa…" : "Masuk"}
    </button>
  );
}
