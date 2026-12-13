"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BriefcaseBusiness, Camera, ShieldCheck, Wrench } from "lucide-react";
import { Brand } from "@/components/Brand";
import { getSignedInAccount, signOutDemoAccount, type DemoAccount } from "@/lib/demo-store";

const roles = [
  { title: "Customer", description: "Find trusted local technicians.", icon: Camera },
  { title: "Professional", description: "Get service requests and grow your work.", icon: Wrench },
  { title: "Employer", description: "Post jobs and find skilled people.", icon: BriefcaseBusiness },
  { title: "Job Seeker", description: "Create a profile and find your next role.", icon: ShieldCheck },
];

export default function Home() {
  const [session, setSession] = useState<{ checked: boolean; account: DemoAccount | null }>({
    checked: false,
    account: null,
  });

  useEffect(() => {
    // Demo session storage is only available after the browser mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession({ checked: true, account: getSignedInAccount() });
  }, []);

  function signOut() {
    signOutDemoAccount();
    setSession({ checked: true, account: null });
  }

  const dashboardHref = session.account?.role ? "/dashboard" : "/choose-role";
  const dashboardLabel = session.account?.role ? "My dashboard" : "Continue setup";

  return (
    <main className="welcome-page">
      <header className="welcome-header">
        <Brand />
        {session.checked && (session.account ? (
          <div className="welcome-header-actions">
            <button type="button" className="btn btn-light" onClick={signOut}>Log out</button>
          </div>
        ) : <Link href="/login" className="btn btn-light">Sign in</Link>)}
      </header>

      <section className="welcome-hero">
        <div className="welcome-glow" aria-hidden="true" />
        <div className="welcome-content">
          <div className="welcome-mark"><ShieldCheck size={29} /></div>
          <p className="welcome-eyebrow">SERVICES · SKILLS · OPPORTUNITY</p>
          <h1 className="welcome-title"><span>CCTV</span> <span>TECH</span> <span>GURU</span></h1>
          <p className="welcome-copy">The right people for the work that matters.</p>
          <div className="welcome-actions">
            {session.checked && (session.account ? (
              <Link href={dashboardHref} className="btn btn-primary">{dashboardLabel} <ArrowRight size={17} /></Link>
            ) : (
              <>
                <Link href="/signup" className="btn btn-primary">Get started <ArrowRight size={17} /></Link>
                <Link href="/login" className="btn btn-light">Log in</Link>
              </>
            ))}
          </div>
          <div className="welcome-role-list" aria-label="Ways to use CCTV Tech Guru">
            {roles.map(({ title, description, icon: Icon }) => (
              <article className="welcome-role" key={title}>
                <Icon size={18} />
                <div><b>{title}</b><small>{description}</small></div>
              </article>
            ))}
          </div>
          <p className="welcome-demo-note">Demo experience · account and activity data stay in this browser</p>
        </div>
      </section>
    </main>
  );
}
