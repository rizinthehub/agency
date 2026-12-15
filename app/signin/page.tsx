"use client";
import { useRouter } from "next/navigation";
import { SignIn } from "@thunderid/nextjs";

export default function SignInPage() {
  const router = useRouter();
  return (
    <section className="auth-page">
      <SignIn onSuccess={() => router.push("/")} />
    </section>
  );
}
