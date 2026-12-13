"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, Camera, Check, ChevronRight, ShieldCheck, Wrench } from "lucide-react";
import { Brand } from "@/components/Brand";
import { getSignedInAccount, setAccountRole, type UserRole } from "@/lib/demo-store";

const roleOptions: {
  role: UserRole;
  title: string;
  description: string;
  icon: typeof Camera;
}[] = [
  { role: "customer", title: "Customer", description: "Find a service and book a trusted professional.", icon: Camera },
  { role: "professional", title: "Professional", description: "Receive service requests and manage your work.", icon: Wrench },
  { role: "employer", title: "Employer", description: "Post vacancies and connect with job applicants.", icon: BriefcaseBusiness },
  { role: "employee", title: "Job Seeker", description: "Build your profile and apply for relevant jobs.", icon: ShieldCheck },
];

export default function ChooseRolePage() {
  const router = useRouter();
  const [selected, setSelected] = useState<UserRole>("customer");

  useEffect(() => {
    const account = getSignedInAccount();
    if (!account?.verified) {
      router.replace("/login?mode=register");
      return;
    }
  }, [router]);

  function continueToDashboard() {
    const account = getSignedInAccount();
    if (!account?.verified) {
      router.replace("/login");
      return;
    }
    setAccountRole(account.email, selected);
    router.push("/dashboard");
  }

  return (
    <main className="role-page">
      <header className="role-header"><Brand /></header>
      <section className="role-content">
        <p className="auth-kicker">ACCOUNT VERIFIED · DEMO</p>
        <h1>How would you like to use CCTV Tech Guru?</h1>
        <p className="muted">Choose one account type. You can log in later and return to this role.</p>
        <div className="role-grid">
          {roleOptions.map(({ role, title, description, icon: Icon }) => (
            <button type="button" className={`role-card${selected === role ? " selected" : ""}`} key={role} onClick={() => setSelected(role)} aria-pressed={selected === role}>
              <span className="role-icon"><Icon size={22} /></span>
              <span className="role-card-copy"><b>{title}</b><small>{description}</small></span>
              <span className="role-check">{selected === role && <Check size={17} />}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary role-continue" onClick={continueToDashboard}>
          Continue as {roleOptions.find((option) => option.role === selected)?.title} <ChevronRight size={18} />
        </button>
        <small className="role-demo-note">Demo role selection is saved in this browser.</small>
      </section>
    </main>
  );
}
