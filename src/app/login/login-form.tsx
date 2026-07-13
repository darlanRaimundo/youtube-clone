"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { login } from "./actions";
import { initialLoginState } from "./types";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
}

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(login, initialLoginState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-300">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoFocus
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby="login-email-error"
          placeholder="voce@email.com"
          className="auth-input"
        />
        <div id="login-email-error"><FieldError message={state.fieldErrors?.email} /></div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium text-zinc-300">Senha</label>
          <span className="text-xs text-zinc-600">Recuperação em breve</span>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby="login-password-error"
            placeholder="Sua senha"
            className="auth-input pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-zinc-500 transition hover:text-zinc-200"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={showPassword}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
              <path d={showPassword ? "M4 4l16 16M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c5.3 0 9 5 9 5a17 17 0 0 1-3 3.5M6.6 6.6A17.2 17.2 0 0 0 3 9s3.7 5 9 5c.7 0 1.3-.1 1.9-.2" : "M3 12s3.7-5 9-5 9 5 9 5-3.7 5-9 5-9-5-9-5Zm9 2a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div id="login-password-error"><FieldError message={state.fieldErrors?.password} /></div>
      </div>

      {state.message && (
        <p role="alert" className="rounded-xl border border-red-400/15 bg-red-500/8 px-4 py-3 text-sm leading-6 text-red-300">{state.message}</p>
      )}

      <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center rounded-full bg-red-600 px-5 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Entrando..." : "Entrar"}
      </button>

      <p className="text-center text-sm text-zinc-500">Ainda não tem uma conta? <Link href="/cadastro" className="font-medium text-zinc-200 hover:text-white">Criar conta</Link></p>
    </form>
  );
}
