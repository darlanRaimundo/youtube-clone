"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signUp } from "./actions";
import { initialSignUpState } from "./types";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
}

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, initialSignUpState);

  if (state.status === "success") {
    return (
      <div className="py-4 text-center" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-400/20">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" aria-hidden="true">
            <path d="m5 12.5 4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="mt-5 text-2xl font-bold">
          {state.requiresEmailConfirmation ? "Confira seu e-mail" : "Conta criada!"}
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-zinc-400">
          {state.requiresEmailConfirmation
            ? "Enviamos um link de confirmação. Abra-o para ativar sua conta e começar a publicar."
            : "Seu canal já está pronto. Você pode começar a explorar a plataforma."}
        </p>
        <Link href="/" className="mt-7 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">
          Voltar para o início
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div className="absolute -left-[10000px]" aria-hidden="true">
        <label htmlFor="company">Empresa</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor="displayName" className="mb-2 block text-sm font-medium text-zinc-300">Nome do canal</label>
        <input id="displayName" name="displayName" type="text" required minLength={2} maxLength={60} autoComplete="name" aria-invalid={Boolean(state.fieldErrors?.displayName)} aria-describedby="displayName-error" placeholder="Como seu canal será conhecido" className="auth-input" />
        <div id="displayName-error"><FieldError message={state.fieldErrors?.displayName} /></div>
      </div>

      <div>
        <label htmlFor="username" className="mb-2 block text-sm font-medium text-zinc-300">Nome de usuário</label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-zinc-600">@</span>
          <input id="username" name="username" type="text" required minLength={3} maxLength={30} pattern="[a-z0-9_]+" autoComplete="username" spellCheck={false} aria-invalid={Boolean(state.fieldErrors?.username)} aria-describedby="username-help username-error" placeholder="seu_usuario" className="auth-input pl-9" />
        </div>
        <p id="username-help" className="mt-1.5 text-xs text-zinc-600">Somente letras minúsculas, números e underline.</p>
        <div id="username-error"><FieldError message={state.fieldErrors?.username} /></div>
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-zinc-300">E-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" aria-invalid={Boolean(state.fieldErrors?.email)} aria-describedby="email-error" placeholder="voce@email.com" className="auth-input" />
        <div id="email-error"><FieldError message={state.fieldErrors?.email} /></div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-zinc-300">Senha</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" aria-invalid={Boolean(state.fieldErrors?.password)} aria-describedby="password-error" placeholder="Mínimo 8 caracteres" className="auth-input" />
          <div id="password-error"><FieldError message={state.fieldErrors?.password} /></div>
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-zinc-300">Confirmar senha</label>
          <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" aria-invalid={Boolean(state.fieldErrors?.confirmPassword)} aria-describedby="confirmPassword-error" placeholder="Repita sua senha" className="auth-input" />
          <div id="confirmPassword-error"><FieldError message={state.fieldErrors?.confirmPassword} /></div>
        </div>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-zinc-400">
          <input name="terms" type="checkbox" className="mt-0.5 size-4 rounded border-white/20 bg-white/5 accent-red-600" aria-invalid={Boolean(state.fieldErrors?.terms)} />
          <span>Concordo com os <a href="#" className="text-zinc-200 underline decoration-zinc-600 underline-offset-4">Termos de Uso</a> e a <a href="#" className="text-zinc-200 underline decoration-zinc-600 underline-offset-4">Política de Privacidade</a>.</span>
        </label>
        <FieldError message={state.fieldErrors?.terms} />
      </div>

      {state.message && (
        <p role="alert" className="rounded-xl border border-red-400/15 bg-red-500/8 px-4 py-3 text-sm text-red-300">{state.message}</p>
      )}

      <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center rounded-full bg-red-600 px-5 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Criando sua conta..." : "Criar minha conta"}
      </button>

      <p className="text-center text-sm text-zinc-500">Já tem uma conta? <Link href="/login" className="font-medium text-zinc-200 hover:text-white">Entrar</Link></p>
    </form>
  );
}
