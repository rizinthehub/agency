"use client";

import { SignUp } from "@thunderid/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link href="/" className="brand" style={{ marginBottom: 18 }}>
          <span className="dot" aria-hidden /> AGENCY
        </Link>
        <p className="eyebrow">Onboard</p>
        <SignUp afterSignUpUrl="/" />
      </div>
    </div>
  );
}