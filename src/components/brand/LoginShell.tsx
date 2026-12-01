"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useActionState } from "react";
import {
  loginAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { BrandMark } from "@/components/brand/BrandMark";
import { PepsiAurora } from "@/components/brand/PepsiAurora";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ClickSpark = dynamic(() => import("@/components/ClickSpark"), {
  ssr: false,
  loading: () => null,
});

const initialState: AuthActionState = null;

export function LoginShell() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden bg-white text-[#0b1220]">
      <PepsiAurora />
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12">
        <ClickSpark
          sparkColor="#005EEF"
          sparkSize={10}
          sparkRadius={24}
          sparkCount={8}
          className="w-full max-w-sm"
        >
          <div className="surface-raised brand-rail fade-up w-full space-y-8 rounded-md p-6 sm:p-8">
            <div className="flex flex-col items-center gap-4 text-center">
              <BrandMark size="lg" priority />
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#004b93] uppercase sm:tracking-[0.28em]">
                  PCPPI Christmas Party
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-[#0b1220]">
                  Admin login
                </h1>
                <p className="text-sm leading-6 text-[#5b6b86]">
                  Sign in to manage attendance, QR codes, and door scanning.
                </p>
              </div>
            </div>

            <form className="space-y-4" action={formAction}>
              <div className="space-y-2 text-left">
                <Label htmlFor="email" className="text-[#0b1220]">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="admin@example.com"
                  className="h-11 rounded-md border-[#d7e0ee] bg-white text-[#0b1220]"
                  disabled={pending}
                />
              </div>
              <div className="space-y-2 text-left">
                <Label htmlFor="password" className="text-[#0b1220]">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-11 rounded-md border-[#d7e0ee] bg-white text-[#0b1220]"
                  disabled={pending}
                />
              </div>

              {state?.error ? (
                <p
                  role="alert"
                  className="rounded-md border border-[#f3c4c7] bg-[#fff1f2] px-3 py-2 text-left text-sm text-[#e32934]"
                >
                  {state.error}
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={pending}
              >
                {pending ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <div className="text-center">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center text-sm font-medium text-[#004b93] hover:underline"
              >
                Back to home
              </Link>
            </div>
          </div>
        </ClickSpark>
      </main>
    </div>
  );
}
