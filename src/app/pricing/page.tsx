import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness, Check, ShieldCheck } from "lucide-react";

export default function PricingPage() {
  return (
    <main className="employer-pricing-page">
      <header className="employer-pricing-header">
        <Link href="/dashboard" className="auth-back"><ArrowLeft size={16} /> Back to employer dashboard</Link>
        <span className="demo-badge"><ShieldCheck size={14} /> Demo pricing</span>
      </header>
      <section className="employer-pricing-content">
        <span className="plan-icon"><BriefcaseBusiness size={23} /></span>
        <p className="auth-kicker">FOR EMPLOYERS ONLY</p>
        <h1>One annual plan to find your next great hire.</h1>
        <article className="employer-plan-card card">
          <div className="plan-price">₹999 <small>/ year</small></div>
          <p className="muted">Applicable tax is added at checkout.</p>
          <ul>
            <li><Check size={16} /> Post job requirements by role and location</li>
            <li><Check size={16} /> Review applicant profiles and resumes</li>
            <li><Check size={16} /> Contact candidates you are interested in</li>
          </ul>
          <p className="notice-banner">Demo only: no tax calculation or payment is processed.</p>
          <Link className="btn btn-primary" href="/dashboard">Continue to employer plan <BriefcaseBusiness size={17} /></Link>
        </article>
      </section>
    </main>
  );
}
