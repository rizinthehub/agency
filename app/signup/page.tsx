"use client";

import { SignUp } from "@thunderid/nextjs";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <SignUp afterSignUpUrl="/" />
    </main>
  );
}