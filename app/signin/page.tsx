"use client";

import { SignIn } from "@thunderid/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignInPage() {
  const router = useRouter();

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link href="/" className="brand" style={{ marginBottom: 18 }}>
          <span className="dot" aria-hidden /> AGENCY
        </Link>
        <p className="eyebrow">Access</p>
        <SignIn onSuccess={() => router.push("/")} />
      </div>
    </div>
  );
}