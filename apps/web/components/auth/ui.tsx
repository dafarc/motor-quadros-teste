"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

import { APP_NAME } from "@/lib/brand";

/** Peças das telas de fora do sistema (entrada e senha), com o visual de globals.css. */

export const authInput =
  "min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-primary focus:ring-2 focus:ring-primary/15";
export const authPrimary =
  "min-h-11 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-high disabled:opacity-50";
export const authSecondary =
  "min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-50";
export const authLink =
  "text-sm font-medium text-primary underline-offset-2 hover:underline disabled:no-underline disabled:opacity-50";

export function AuthShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-neutral-50 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center gap-2.5 px-1">
          <span aria-hidden className="flex h-[18px] items-start gap-[3px]">
            <span className="h-[18px] w-[5px] rounded-[2px] bg-primary" />
            <span className="h-3 w-[5px] rounded-[2px] bg-tertiary-fixed" />
            <span className="h-[15px] w-[5px] rounded-[2px] bg-primary" />
          </span>
          <span className="text-sm font-semibold text-brand">{APP_NAME}</span>
        </div>
        <section className="rounded-xl border border-(color:--card-line) bg-white p-6 shadow-premium-soft sm:p-7">
          <h1 className="text-2xl">{title}</h1>
          {intro && <p className="mt-2 text-sm text-neutral-600">{intro}</p>}
          <div className="mt-6">{children}</div>
        </section>
      </div>
    </main>
  );
}

export function AuthError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg bg-danger/5 px-3 py-2 text-sm text-danger">
      {children}
    </p>
  );
}

export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${authInput} pr-11`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Esconder senha" : "Mostrar senha"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-neutral-500 hover:text-neutral-800"
      >
        <Icon aria-hidden size={18} />
      </button>
    </div>
  );
}
