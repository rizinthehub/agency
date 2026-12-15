"use client";
import { SignUp } from "@thunderid/nextjs";

export default function SignUpPage() {
  return (
    <section className="auth-page">
      <SignUp afterSignUpUrl="/" />
    </section>
  );
}
