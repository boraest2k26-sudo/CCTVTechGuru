"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MailCheck, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/Brand";
import {
  getAccounts,
  saveAccounts,
  setSignedInAccount,
  type DemoAccount,
} from "@/lib/demo-store";

type Mode = "login" | "register";
type Step = "details" | "verify";

export function AuthForm({ initialMode }: { initialMode: Mode }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");

  function submitDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = getAccounts();

    if (mode === "register") {
      const existingAccount = accounts.find((account) => account.email === normalizedEmail);
      if (existingAccount?.verified) {
        setNotice("An account already exists for this email. Please log in instead.");
        return;
      }

      const account: DemoAccount = {
        email: normalizedEmail,
        name: name.trim(),
        role: null,
        verified: false,
      };
      saveAccounts([
        ...accounts.filter((saved) => saved.email !== normalizedEmail),
        account,
      ]);
      setPendingEmail(normalizedEmail);
      setStep("verify");
      return;
    }

    const account = accounts.find(
      (saved) => saved.email === normalizedEmail && saved.verified,
    );
    if (!account) {
      setNotice("No verified demo account was found for this email. Sign up to create one.");
      return;
    }

    setSignedInAccount(account);
    router.push(account.role ? "/dashboard" : "/choose-role");
  }

  function verifyEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.trim() !== "123456") {
      setNotice("That demo verification code is incorrect.");
      return;
    }

    const accounts = getAccounts();
    const account = accounts.find((saved) => saved.email === pendingEmail);
    if (!account) {
      setNotice("Your pending demo sign-up could not be found. Please start again.");
      return;
    }

    const verifiedAccount = { ...account, verified: true };
    saveAccounts(
      accounts.map((saved) =>
        saved.email === pendingEmail ? verifiedAccount : saved,
      ),
    );
    setSignedInAccount(verifiedAccount);
    router.push("/choose-role");
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setStep("details");
    setNotice("");
  }

  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Brand inverse />
        <div className="auth-aside-copy">
          <div className="badge auth-badge"><ShieldCheck size={14} /> YOUR WORK, CONNECTED</div>
          <h1>One place to find the people and opportunities you need.</h1>
          <p>Book trusted technical services, grow your professional work, hire skilled talent or find your next job.</p>
        </div>
        <small className="auth-copyright">© 2026 CCTV Tech Guru</small>
      </aside>

      <section className="auth-panel">
        <Link href="/" className="auth-back"><ArrowLeft size={16} /> Back to welcome</Link>
        <div className="card auth-card">
          {step === "details" ? (
            <>
              <p className="auth-kicker">{mode === "login" ? "WELCOME BACK" : "JOIN THE NETWORK"}</p>
              <h2>{mode === "login" ? "Log in" : "Create your account"}</h2>
              <p className="muted auth-intro">
                {mode === "login"
                  ? "Continue with the role saved to your demo account."
                  : "Sign up with your email, then choose how you want to use the website."}
              </p>
              <form onSubmit={submitDetails} className="auth-form">
                {mode === "register" && (
                  <label>
                    Full name
                    <input className="field" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
                  </label>
                )}
                <label>
                  Email address
                  <input className="field" required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </label>
                <label>
                  Password
                  <input className="field" required type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} />
                </label>
                {notice && <p className="form-notice" role="alert">{notice}</p>}
                <button className="btn btn-primary auth-submit">
                  {mode === "login" ? "Continue" : "Sign up"} <ArrowRight size={17} />
                </button>
              </form>
              <button type="button" className="auth-switch" onClick={() => switchMode(mode === "login" ? "register" : "login")}>
                {mode === "login" ? "New here? Create an account" : "Already signed up? Log in"}
              </button>
              <div className="demo-auth-note">
                <b>Demo sign-in only</b>
                <span>No email is sent and passwords are not stored. Use the visible verification code on the next step.</span>
                {mode === "login" && <small>Sample account: customer@cctvtechguru.demo · password: demo1234</small>}
              </div>
            </>
          ) : (
            <>
              <span className="auth-step-icon"><MailCheck size={23} /></span>
              <p className="auth-kicker">EMAIL CHECK · DEMO</p>
              <h2>Verify your email</h2>
              <p className="muted auth-intro">Enter the demo code for <b>{pendingEmail}</b> to continue.</p>
              <form onSubmit={verifyEmail} className="auth-form">
                <label>
                  Verification code
                  <input className="field verification-input" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} />
                </label>
                <div className="demo-code">Demo code: <b>123456</b> <span>(no email is sent)</span></div>
                {notice && <p className="form-notice" role="alert">{notice}</p>}
                <button className="btn btn-primary auth-submit">Verify and continue <ArrowRight size={17} /></button>
              </form>
              <button type="button" className="auth-switch" onClick={() => { setStep("details"); setNotice(""); }}>
                <ArrowLeft size={14} /> Change sign-up details
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return <AuthForm initialMode="login" />;
}
