"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import type { LoginState } from "./types";

function valueOf(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function safeDestination(value: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = valueOf(formData, "email").toLowerCase();
  const password = valueOf(formData, "password");
  const next = safeDestination(valueOf(formData, "next"));
  const fieldErrors: LoginState["fieldErrors"] = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Informe um e-mail válido.";
  }
  if (!password) {
    fieldErrors.password = "Informe sua senha.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Revise os campos destacados.",
      fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        status: "error",
        message: "Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.",
      };
    }

    if (error.code === "over_request_rate_limit" || error.status === 429) {
      return {
        status: "error",
        message: "Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.",
      };
    }

    return {
      status: "error",
      message: "E-mail ou senha incorretos.",
    };
  }

  redirect(next);
}
