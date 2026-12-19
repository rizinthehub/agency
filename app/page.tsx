"use client";

import Link from "next/link";
import { SignedIn, SignedOut } from "@thunderid/nextjs";
import { DossierStage } from "./components/DossierStage";

export default function Home() {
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
              <Link href="/signin">Sign In</Link>
              <Link href="/signup">Get started</Link>
            </SignedOut>
            <SignedIn>
              <Link href="/agency">Go to the Agency</Link>
            </SignedIn>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO — editorial split, authored illustration as focal point */}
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
                with a cryptographic click.
              </p>
              <div className="hero-actions">
                <Link href="/signup" className="btn btn-accent">Get started</Link>
                <Link href="#how" className="btn btn-ghost">See how it works</Link>
              </div>
            </div>

            <figure className="hero-figure" aria-hidden="true">
              <DossierStage />
            </figure>
          </div>
        </section>

        {/* FEATURES — ruled list, not three identical cards */}
        <section className="section" id="features">
          <div className="wrap">
            <div className="section-head">
              <h2>The personnel bureau, for bots</h2>
              <p>Three verbs. One filing system. Zero shared API keys.</p>
            </div>
            <ul className="feature-list">
              <li className="feature-row">
                <span className="feature-idx">01</span>
                <span className="feature-verb">Hire</span>
                <div>
                  <h3>Real identities</h3>
                  <p>Every agent gets a verifiable ThunderID, not a shared API key.</p>
                </div>
              </li>
              <li className="feature-row">
                <span className="feature-idx">02</span>
                <span className="feature-verb">Manage</span>
                <div>
                  <h3>Scoped authority</h3>
                  <p>Grant only the access each agent needs — and nothing it doesn&apos;t.</p>
                </div>
              </li>
              <li className="feature-row">
                <span className="feature-idx">03</span>
                <span className="feature-verb">Fire</span>
                <div>
                  <h3>Cryptographic offboarding</h3>
                  <p>Termination is signed, instant, and irreversible.</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* HOW IT WORKS — numbered dossier */}
        <section className="section" id="how">
          <div className="wrap">
            <div className="section-head">
              <h2>From prompt to payroll in three steps</h2>
              <p>
                No console spelunking. Spin up an agent identity the same way
                you&apos;d onboard a contractor.
              </p>
            </div>

            <div className="steps">
              <div className="step">
                <div className="step-num">01</div>
                <div>
                  <h3>Create the identity</h3>
                  <p>Issue a ThunderID for the agent — name, role, and a cryptographic keypair it actually owns.</p>
                </div>
              </div>
              <div className="step">
                <div className="step-num">02</div>
                <div>
                  <h3>Scope the authority</h3>
                  <p>Assign the exact permissions the job requires. Revoke any of them without touching the others.</p>
                </div>
              </div>
              <div className="step">
                <div className="step-num">03</div>
                <div>
                  <h3>Fire with a click</h3>
                  <p>When the task is done, terminate the identity. The signature invalidates it everywhere at once.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CLOSING CTA — full-bleed ink band */}
        <section className="cta-band" id="start">
          <div className="wrap cta-inner">
            <div>
              <h2>Give your agents the HR they deserve</h2>
              <p>Join the Agentic AI Community Day and put your bots on the books.</p>
            </div>
            <Link href="/signup" className="btn btn-accent">Get started</Link>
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