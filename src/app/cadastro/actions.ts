"use server";

import { createClient } from "@/lib/supabase/server";

import type { SignUpState } from "./types";

function valueOf(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function signUp(
  _previousState: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  // Campo invisível: bots costumam preenchê-lo, pessoas não.
  if (valueOf(formData, "company")) {
    return { status: "success", requiresEmailConfirmation: true };
  }

  const displayName = valueOf(formData, "displayName");
  const username = valueOf(formData, "username").toLowerCase();
  const email = valueOf(formData, "email").toLowerCase();
  const password = valueOf(formData, "password");
  const confirmPassword = valueOf(formData, "confirmPassword");
  const acceptedTerms = formData.get("terms") === "on";
  const fieldErrors: SignUpState["fieldErrors"] = {};

  if (displayName.length < 2 || displayName.length > 60) {
    fieldErrors.displayName = "Informe um nome entre 2 e 60 caracteres.";
  }
  if (!/^[a-z0-9_]{3,30}$/.test(username)) {
    fieldErrors.username = "Use de 3 a 30 letras minúsculas, números ou _.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Informe um e-mail válido.";
  }
  if (password.length < 8) {
    fieldErrors.password = "A senha precisa ter pelo menos 8 caracteres.";
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    fieldErrors.password = "A senha precisa conter letras e números.";
  }
  if (password !== confirmPassword) {
    fieldErrors.confirmPassword = "As senhas não coincidem.";
  }
  if (!acceptedTerms) {
    fieldErrors.terms = "Você precisa aceitar os termos para criar a conta.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Revise os campos destacados.",
      fieldErrors,
    };
  }

  const supabase = await createClient();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/confirm`,
      data: {
        display_name: displayName,
        username,
      },
    },
  });

  if (error) {
    const usernameUnavailable =
      error.message.toLowerCase().includes("database") ||
      error.message.toLowerCase().includes("username");

    return {
      status: "error",
      message: usernameUnavailable
        ? "Este nome de usuário não está disponível. Tente outro."
        : "Não foi possível criar sua conta agora. Tente novamente em instantes.",
      fieldErrors: usernameUnavailable
        ? { username: "Escolha outro nome de usuário." }
        : undefined,
    };
  }

  // O Supabase pode ocultar se um e-mail já existe para evitar enumeração de contas.
  return {
    status: "success",
    requiresEmailConfirmation: !data.session,
  };
}
