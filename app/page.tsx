import { SignedIn, SignedOut, SignInButton, UserDropdown } from "@thunderid/nextjs";

export default function Home() {
  return (
    <main className="container">
      <header className="nav">
        <span className="brand">AGENCY</span>
        <div className="nav-right">
          <SignedIn><UserDropdown /></SignedIn>
          <SignedOut><SignInButton>Sign In</SignInButton></SignedOut>
        </div>
      </header>
      <section className="hero">
        <h1>HR for Autonomous Agents</h1>
        <p>Your bots deserve an HR department. Hire AI agents as <strong>real ThunderID identities</strong>, give them scoped authority, and fire them with a click - the termination is cryptographic, not procedural.</p>
        <SignedOut><SignInButton>Get started</SignInButton></SignedOut>
        <SignedIn><a className="btn" href="/agency">Go to the Agency</a></SignedIn>
      </section>
      <footer>Built for the Agentic AI Community Day - Identity by ThunderID - Agents are people too (legally distinct, emotionally complicated).</footer>
    </main>
  );
}
