"use client";

import { SignIn } from "@thunderid/nextjs";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();

  return (
    <main className="auth-page">
      <SignIn onSuccess={() => router.push("/")} />
    </main>
  );
}