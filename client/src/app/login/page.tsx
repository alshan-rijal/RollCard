"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/ActionButton";
import { Input } from "@/components/ui/TextField";

export default function LoginPage() {
  return (
    <main id="content" tabIndex={-1} className="grid min-h-screen md:grid-cols-2">
      <div className="flex flex-col justify-between gap-12 bg-ink p-12 text-white">
        <Link href="/">
          <Logo onDark />
        </Link>
        <div>
          <h2 className="mb-4 max-w-md text-[40px] font-extrabold leading-[1.1] tracking-tight">
            Every roll number, <span className="text-brand">one card.</span>
          </h2>
          <p className="max-w-[420px] leading-relaxed text-line">
            Log in to open your saved projects and keep adding sections.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-brand px-3 py-1 font-mono text-[13px] font-semibold text-ink">
            5-A-01
          </span>
          <span className="text-sm text-line">Your data stays on your device.</span>
        </div>
      </div>

      <div className="flex items-center justify-center p-12">
        <form
          className="flex w-full max-w-[380px] flex-col gap-5"
          onSubmit={(e) => e.preventDefault()}
        >
          <div>
            <h1 className="mb-2 text-[30px] font-bold tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground">Log in to your RollCard account.</p>
          </div>
          <Input label="Email" type="email" placeholder="you@school.edu.np" autoComplete="email" />
          <div>
            <div className="mb-1.5 flex justify-end">
              {/* TODO: not implemented */}
              <a href="#" className="text-[13px] font-semibold underline">
                Forgot password?
              </a>
            </div>
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="h-12 py-0">
            Log in
          </Button>
          <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
            <div className="h-px flex-1 bg-line" />
            or
            <div className="h-px flex-1 bg-line" />
          </div>
          {/* TODO: not implemented */}
          <Button type="button" variant="outline" className="h-12 py-0">
            Continue with Google
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            New to RollCard?{" "}
            {/* TODO: not implemented */}
            <a
              href="#"
              className="font-bold text-ink underline decoration-brand decoration-[3px] underline-offset-2"
            >
              Create an account
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}
