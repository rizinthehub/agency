"use client";

import Link from "next/link";
import { SignedIn, SignedOut } from "@thunderid/nextjs";
import { useRouter } from "next/navigation";

/* Inline vector animation — agent identity mesh (no raster image, no fake divs). */
function AgentMesh() {
  const nodes = [
    { x: 70, y: 80, active: false, d: "0s" },
    { x: 205, y: 48, active: false, d: "0.4s" },
    { x: 340, y: 92, active: true, d: "0.8s" },
    { x: 140, y: 185, active: false, d: "0.2s" },
    { x: 300, y: 205, active: false, d: "0.6s" },
    { x: 425, y: 165, active: false, d: "1s" },
    { x: 235, y: 305, active: false, d: "0.3s" },
    { x: 95, y: 285, active: false, d: "0.9s" },
  ];
  const edges = [
    [0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4],
    [4, 5], [3, 6], [6, 7], [4, 6], [2, 5], [7, 3],
  ];
  return (
    <svg
      className="mesh"
      viewBox="0 0 480 380"
      role="img"
      aria-label="Network of autonomous agent identities linked by ThunderID"
    >
      <g className="edges" fill="none">
        {edges.map(([a, b], i) => (
          <line
            key={i}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
          />
        ))}
      </g>
      <g className="nodes">
        {nodes.map((n, i) => (
          <circle
            key={i}
            className={n.active ? "node is-active" : "node"}
            cx={n.x}
            cy={n.y}
            r={n.active ? 9 : 6}
            style={{ animationDelay: n.d }}
          />
        ))}
      </g>
    </svg>
  );
}

export default function Home() {
  const router = useRouter();

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <Link href="/" className="brand">
            AGENCY
          </Link>
          <nav className="nav-links">
            <Link href="#how" className="hide-sm">How it works</Link>
            <Link href="#start" className="hide-sm">Network</Link>
            <SignedOut>
              <Link href="/signin" className="btn btn-ghost">Sign In</Link>
              <Link href="/signup" className="btn btn-accent">Get started</Link>
            </SignedOut>
            <SignedIn>
              <button className="btn btn-accent" onClick={() => router.push("/")}>
                Go to the Agency
              </button>
            </SignedIn>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO — split / asymmetric, vector animation as focal point */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Agentic AI Community Day</p>
              <h1>
                HR for <span className="em">Autonomous</span> Agents
              </h1>
              <p className="lead">
                Your bots deserve an HR department. Hire agents as real
                ThunderID identities, scope their authority, and fire them
                with a click.
              </p>
              <div className="hero-actions">
                <Link href="/signup" className="btn btn-accent">Get started</Link>
                <Link href="#how" className="btn btn-ghost">See how it works</Link>
              </div>
            </div>

            <figure className="hero-figure" aria-hidden="true">
              <AgentMesh />
            </figure>
          </div>
        </section>

        {/* FEATURE STRIP — distinct verbs, not three identical cards */}
        <section className="strip">
          <div className="wrap">
            <div className="strip-grid">
              <div className="feature">
                <span className="k">Hire</span>
                <h3>Real identities</h3>
                <p>Every agent gets a verifiable ThunderID, not a shared API key.</p>
              </div>
              <div className="feature">
                <span className="k">Manage</span>
                <h3>Scoped authority</h3>
                <p>Grant only the access each agent needs — and nothing it doesn&apos;t.</p>
              </div>
              <div className="feature">
                <span className="k">Fire</span>
                <h3>Cryptographic offboarding</h3>
                <p>Termination is signed, instant, and irreversible.</p>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — numbered, asymmetric */}
        <section className="section" id="how">
          <div className="wrap">
            <div className="section-head">
              <h2>From prompt to payroll in three steps</h2>
              <p className="muted">
                No console spelunking. Spin up an agent identity the same way
                you&apos;d onboard a contractor.
              </p>
            </div>

            <div className="steps">
              <div className="step">
                <div className="num">1</div>
                <div>
                  <h3>Create the identity</h3>
                  <p>Issue a ThunderID for the agent — name, role, and a cryptographic keypair it actually owns.</p>
                </div>
              </div>
              <div className="step">
                <div className="num">2</div>
                <div>
                  <h3>Scope the authority</h3>
                  <p>Assign the exact permissions the job requires. Revoke any of them without touching the others.</p>
                </div>
              </div>
              <div className="step">
                <div className="num">3</div>
                <div>
                  <h3>Fire with a click</h3>
                  <p>When the task is done, terminate the identity. The signature invalidates it everywhere at once.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="section" id="start">
          <div className="wrap">
            <div className="cta">
              <div>
                <h2>Give your agents the HR they deserve</h2>
                <p>Join the Agentic AI Community Day and put your bots on the books.</p>
              </div>
              <div className="hero-actions">
                <Link href="/signup" className="btn btn-accent">Get started</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <span className="brand">AGENCY</span>
          <p>
            Built for the Agentic AI Community Day · Identity by ThunderID ·
            Agents are people too (legally distinct, emotionally complicated).
          </p>
        </div>
      </footer>
    </>
  );
}