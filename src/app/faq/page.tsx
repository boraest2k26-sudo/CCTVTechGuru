import { SiteHeader } from "@/components/SiteHeader";

export default function FAQPage() {
  const faqs = [
    ["How do I find a technician?", "Search by service, city or PIN code, compare professional profiles and request a visit. After diagnosis, review the repair quote before approving work."],
    ["Are payments real?", "No. This demo does not collect payments, transfer platform fees or send messages outside this browser."],
    ["How do job applications work?", "Complete your job seeker profile, add your resume and contact details, then apply to jobs for free."],
    ["Can one account use multiple roles?", "Each account selects one role. Logging in later returns you to the role saved for that account."],
    ["How much is the employer plan?", "The demo employer plan is ₹999 per year plus applicable tax. No payment or tax calculation is processed."],
  ];

  return (
    <main>
      <SiteHeader />
      <section style={{ padding: "52px 0" }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="badge">FREQUENTLY ASKED QUESTIONS</div>
          <h1 className="faq-title">Answers to common questions</h1>
          <div style={{ display: "grid", gap: 12 }}>
            {faqs.map(([question, answer]) => (
              <details key={question} className="card" style={{ padding: "18px 20px" }}>
                <summary style={{ cursor: "pointer", fontWeight: 800, color: "#183F32" }}>{question}</summary>
                <p className="muted" style={{ lineHeight: 1.6, marginBottom: 0 }}>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
