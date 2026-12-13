"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarDays, Camera, Cable, Check, ChevronDown, CircleDollarSign,
  ClipboardList, Fan, FileText, Fingerprint, KeyRound, Lightbulb, Mail, MapPin, MessageCircle, Monitor,
  Network, Search, Settings, ShieldCheck, UserRound, Wrench, Wifi, Zap, Trash2,
} from "lucide-react";
import { Brand } from "@/components/Brand";
import { jobs as sampleJobs, professionals, services as serviceCatalog } from "@/data/demo";
import type { Professional } from "@/data/demo";
import {
  createDemoId,
  getDemoApplications,
  getDemoJobs,
  getDemoMessages,
  getDemoProfessionalProfiles,
  getDemoResume,
  getSignedInAccount,
  getServiceRequests,
  saveDemoApplications,
  saveDemoJobs,
  saveDemoMessages,
  saveDemoProfessionalProfiles,
  saveDemoResume,
  saveServiceRequests,
  signOutDemoAccount,
  type DemoAccount,
  type DemoApplication,
  type DemoJob,
  type DemoMessage,
  type DemoProfessionalProfile,
  type ServiceRequest,
  type ServiceRequestStatus,
  type UserRole,
} from "@/lib/demo-store";

const roleLabels: Record<UserRole, string> = {
  customer: "Customer",
  professional: "Professional",
  employer: "Employer",
  employee: "Job Seeker",
};

const menus: Record<UserRole, string[]> = {
  customer: ["Find Professionals", "My Requests"],
  professional: ["Service Requests", "My Work", "My Profile"],
  employer: ["My Jobs", "Post a Job", "Applicants", "Employer Plan"],
  employee: ["Find Jobs", "My Applications", "My Profile"],
};

function getDashboardTabKey(account: DemoAccount) {
  return `ctg_dashboard_tab_${account.email}_${account.role}`;
}

function formatJobPostedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

const platformFee = 259;
const sampleJobRecords: DemoJob[] = sampleJobs.map((job) => ({
  id: `sample-${job.id}`,
  employerEmail: "sample-employer@cctvtechguru.demo",
  company: job.company,
  title: job.title,
  description: `${job.title} role with ${job.experience} experience. Skills: ${job.skills.join(", ")}.`,
  location: job.location,
  skills: job.skills,
  createdAt: job.posted,
}));

type JobSeekerProfile = {
  name: string;
  phone: string;
  city: string;
  experience: string;
  skills: string;
  resumeName: string;
  resumeId?: string;
};

const emptyProfile: JobSeekerProfile = {
  name: "",
  phone: "",
  city: "",
  experience: "",
  skills: "",
  resumeName: "",
};

export default function DashboardPage() {
  const router = useRouter();
  const [account, setAccount] = useState<DemoAccount | null>(null);
  const [tab, setTab] = useState("");
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [demoJobs, setDemoJobs] = useState<DemoJob[]>([]);
  const [applications, setApplications] = useState<DemoApplication[]>([]);
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [professionalProfiles, setProfessionalProfiles] = useState<DemoProfessionalProfile[]>([]);
  const [dashboardReady, setDashboardReady] = useState(false);
  const [profile, setProfile] = useState<JobSeekerProfile>(emptyProfile);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribedUntil, setSubscribedUntil] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const savedAccount = getSignedInAccount();
    if (!savedAccount?.verified || !savedAccount.role) {
      router.replace(savedAccount?.verified ? "/choose-role" : "/login");
      return;
    }

    // The local demo session is only available after the client mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAccount(savedAccount);
    const savedTab = localStorage.getItem(getDashboardTabKey(savedAccount));
    setTab(savedTab && menus[savedAccount.role].includes(savedTab) ? savedTab : menus[savedAccount.role][0]);
    setRequests(getServiceRequests());
    setDemoJobs(getDemoJobs());
    setApplications(getDemoApplications());
    setMessages(getDemoMessages());
    setProfessionalProfiles(getDemoProfessionalProfiles());

    if (savedAccount.role === "employee") {
      const savedProfile = localStorage.getItem(`ctg_jobseeker_${savedAccount.email}`);
      if (savedProfile) setProfile(JSON.parse(savedProfile) as JobSeekerProfile);
      else setProfile({ ...emptyProfile, name: savedAccount.name });
    }
    if (savedAccount.role === "employer") {
      const expiry = Number(localStorage.getItem(`ctg_employer_subscribed_${savedAccount.email}`) ?? 0);
      setSubscribedUntil(expiry);
      setSubscribed(expiry > Date.now());
    }
    setDashboardReady(true);
  }, [router]);

  useEffect(() => {
    function syncSharedDemoData(event: StorageEvent) {
      if (event.key === "ctg_service_requests") setRequests(getServiceRequests());
      if (event.key === "ctg_messages") setMessages(getDemoMessages());
      if (event.key === "ctg_jobs") setDemoJobs(getDemoJobs());
      if (event.key === "ctg_applications") setApplications(getDemoApplications());
      if (event.key === "ctg_professional_profiles") setProfessionalProfiles(getDemoProfessionalProfiles());
    }

    window.addEventListener("storage", syncSharedDemoData);
    return () => window.removeEventListener("storage", syncSharedDemoData);
  }, []);

  const allJobs = useMemo(() => [...demoJobs, ...sampleJobRecords], [demoJobs]);
  const professionalProfile = account?.role === "professional"
    ? professionalProfiles.find((savedProfile) => savedProfile.email === account.email)
      ?? (account.email === "technician@cctvtechguru.demo"
        ? { ...professionals[0], email: account.email }
        : null)
    : null;

  function changeTab(nextTab: string) {
    setTab(nextTab);
    if (account?.role && menus[account.role].includes(nextTab)) {
      localStorage.setItem(getDashboardTabKey(account), nextTab);
    }
  }

  function updateRequests(next: ServiceRequest[]) {
    setRequests(next);
    saveServiceRequests(next);
  }

  function updateRequest(id: string, patch: Partial<ServiceRequest>) {
    updateRequests(requests.map((request) => request.id === id ? { ...request, ...patch } : request));
  }

  function updateMessages(next: DemoMessage[]) {
    setMessages(next);
    saveDemoMessages(next);
  }

  function updateApplications(next: DemoApplication[]) {
    setApplications(next);
    saveDemoApplications(next);
  }

  function updateProfessionalProfile(nextProfile: DemoProfessionalProfile) {
    const updatedProfiles = [
      ...professionalProfiles.filter((savedProfile) => savedProfile.email !== nextProfile.email),
      nextProfile,
    ];
    setProfessionalProfiles(updatedProfiles);
    saveDemoProfessionalProfiles(updatedProfiles);
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  }

  function signOut() {
    signOutDemoAccount();
    router.push("/");
  }

  if (!account?.role || !dashboardReady) {
    return <main className="dashboard-loading">Loading your demo workspace…</main>;
  }

  if (account.role === "professional" && !professionalProfile) {
    return <ProfessionalOnboarding account={account} onSave={updateProfessionalProfile} />;
  }

  return (
    <main className={`dashboard-shell${account.role === "employee" ? " dashboard-shell-jobseeker" : ""}`}>
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand"><Brand inverse /></div>
        <p className="dashboard-menu-label">WORKSPACE</p>
        <nav className="dashboard-menu" aria-label="Dashboard">
          {menus[account.role].map((item, index) => {
            const Icon = dashboardIcons[index % dashboardIcons.length];
            return (
              <button type="button" className={`dashboard-nav-item${tab === item ? " active" : ""}`} key={item} onClick={() => changeTab(item)}>
                <Icon size={17} /> {item}
              </button>
            );
          })}
        </nav>
        <div className="dashboard-sidebar-footer">
          <div className="dashboard-user-avatar">{account.name.slice(0, 1).toUpperCase()}</div>
          <div className="dashboard-user-copy"><b>{account.name}</b><small>{roleLabels[account.role]}</small></div>
          <button type="button" onClick={signOut} className="dashboard-signout">Log out</button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <small className="muted">CCTV Tech Guru / {roleLabels[account.role]}</small>
            <h1>{tab}</h1>
          </div>
          <div className="dashboard-topbar-actions">
            {account.role === "employer" && <Link className="btn btn-light" href="/pricing">₹999 / year plan</Link>}
            <span className="demo-badge"><ShieldCheck size={14} /> Demo workspace</span>
          </div>
        </header>

        <div className="dashboard-content">
          {toast && <div className="dashboard-toast" role="status">{toast}</div>}
          {account.role === "customer" && (
            <CustomerWorkspace
              account={account}
              tab={tab}
              requests={requests}
              messages={messages}
              professionalProfiles={professionalProfiles}
              onTabChange={changeTab}
              onRequestsChange={updateRequests}
              onRequestChange={updateRequest}
              onMessagesChange={updateMessages}
              onToast={showToast}
            />
          )}
          {account.role === "professional" && (
            <ProfessionalWorkspace
              account={account}
              tab={tab}
              requests={requests}
              messages={messages}
              profile={professionalProfile ?? { ...professionals[0], email: account.email }}
              onProfileSave={updateProfessionalProfile}
              onRequestChange={updateRequest}
              onMessagesChange={updateMessages}
              onToast={showToast}
            />
          )}
          {account.role === "employer" && (
            <EmployerWorkspace
              account={account}
              tab={tab}
              jobs={allJobs.filter((job) => job.employerEmail === account.email)}
              applications={applications}
              subscribed={subscribed}
              subscribedUntil={subscribed ? subscribedUntil : null}
              onTabChange={changeTab}
              onJobsChange={(next) => {
                const currentEmployerJobIds = new Set(demoJobs.filter((job) => job.employerEmail === account.email).map((job) => job.id));
                const otherEmployerJobs = demoJobs.filter((job) => !currentEmployerJobIds.has(job.id));
                const updatedJobs = [...next, ...otherEmployerJobs];
                setDemoJobs(updatedJobs);
                saveDemoJobs(updatedJobs);
              }}
              onDeleteJob={(jobId) => {
                const job = demoJobs.find((entry) => entry.id === jobId && entry.employerEmail === account.email);
                if (!job) {
                  showToast("This job post is no longer available.");
                  return;
                }
                const updatedJobs = demoJobs.filter((entry) => entry.id !== jobId);
                setDemoJobs(updatedJobs);
                saveDemoJobs(updatedJobs);
                updateApplications(applications.filter((application) => application.jobId !== jobId));
                showToast("Job post and related applications deleted.");
              }}
              onSubscribed={() => {
                const expiry = Date.now() + 365 * 24 * 60 * 60 * 1000;
                localStorage.setItem(`ctg_employer_subscribed_${account.email}`, String(expiry));
                setSubscribedUntil(expiry);
                setSubscribed(true);
                showToast("Demo employer plan activated for one year.");
              }}
              onToast={showToast}
            />
          )}
          {account.role === "employee" && (
            <JobSeekerWorkspace
              account={account}
              tab={tab}
              jobs={allJobs}
              applications={applications}
              profile={profile}
              onProfileChange={(next) => {
                setProfile(next);
                localStorage.setItem(`ctg_jobseeker_${account.email}`, JSON.stringify(next));
              }}
              onApplicationsChange={updateApplications}
              onToast={showToast}
              onTabChange={changeTab}
            />
          )}
        </div>
      </section>
    </main>
  );
}

const dashboardIcons = [ClipboardList, UserRound, BriefcaseBusiness, CircleDollarSign];
const serviceIcons = {
  camera: Camera,
  wrench: Wrench,
  settings: Settings,
  zap: Zap,
  lightbulb: Lightbulb,
  cable: Cable,
  fan: Fan,
  network: Network,
  wifi: Wifi,
  lan: Network,
  monitor: Monitor,
  fingerprint: Fingerprint,
  key: KeyRound,
  shield: ShieldCheck,
  tool: Wrench,
};
const serviceMatchTerms: Record<string, string[]> = {
  "DVR / NVR Configuration": ["dvr", "nvr"],
  "IP Camera Installation": ["ip camera"],
  "Lighting Installation": ["lighting"],
  "Wiring & Maintenance": ["wiring"],
  "Wi-Fi & Router Setup": ["wi fi", "wifi", "router"],
  "Security Systems": ["security", "cctv", "camera", "biometric", "access", "dvr", "nvr"],
};
const popularServiceSpotlights = [
  { name: "CCTV Installation", icon: "camera", description: "Set up cameras for clear, reliable coverage." },
  { name: "CCTV Repair", icon: "wrench", description: "Get your existing security system working again." },
  { name: "DVR / NVR Configuration", icon: "settings", description: "Configure recording, storage, and remote viewing." },
] satisfies Array<{ name: string; icon: keyof typeof serviceIcons; description: string }>;

function normalizeMarketplaceText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function professionalOffersService(professional: Professional, category: string) {
  if (category === "Other Services") return true;
  const terms = serviceMatchTerms[category] ?? [category];
  return professional.services.some((service) => {
    const normalizedService = normalizeMarketplaceText(service);
    return terms.some((term) => normalizedService.includes(normalizeMarketplaceText(term)));
  });
}

const visitTimeSlots = [
  { start: "09:00", end: "11:00" },
  { start: "11:00", end: "13:00" },
  { start: "13:00", end: "15:00" },
  { start: "15:00", end: "17:00" },
  { start: "17:00", end: "19:00" },
  { start: "19:00", end: "21:00" },
];

function localDateValue(date: Date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function formatVisitTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatVisitWindow(start: string, end?: string) {
  const startDate = new Date(start);
  if (!end) return startDate.toLocaleString();
  const endDate = new Date(end);
  const timeOptions: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  return `${startDate.toLocaleDateString()} · ${startDate.toLocaleTimeString([], timeOptions)} – ${endDate.toLocaleTimeString([], timeOptions)}`;
}

function createDemoOtp() {
  return String(Math.floor(100_000 + Math.random() * 900_000));
}

function CustomerWorkspace({
  account, tab, requests, messages, professionalProfiles, onTabChange, onRequestsChange, onRequestChange, onMessagesChange, onToast,
}: {
  account: DemoAccount;
  tab: string;
  requests: ServiceRequest[];
  messages: DemoMessage[];
  professionalProfiles: DemoProfessionalProfile[];
  onTabChange: (tab: string) => void;
  onRequestsChange: (requests: ServiceRequest[]) => void;
  onRequestChange: (id: string, patch: Partial<ServiceRequest>) => void;
  onMessagesChange: (messages: DemoMessage[]) => void;
  onToast: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [showAllServices, setShowAllServices] = useState(false);
  const [selected, setSelected] = useState<(Professional & { email?: string }) | null>(null);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [phone, setPhone] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [appointmentError, setAppointmentError] = useState("");
  const [showProfessionals, setShowProfessionals] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setCurrentTime(Date.now()), 0);
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, []);

  const professionalListings: Array<Professional & { email?: string }> = [
    ...professionals.filter((professional) => !professionalProfiles.some((savedProfile) => savedProfile.id === professional.id)),
    ...professionalProfiles,
  ];
  const filteredServices = serviceCatalog.filter(([serviceName]) => serviceName.toLowerCase().includes(query.trim().toLowerCase()));
  const visibleServices = showAllServices ? filteredServices : filteredServices.slice(0, 6);
  const selectedServiceIconName = serviceCatalog.find(([serviceName]) => serviceName === category)?.[1];
  const SelectedServiceIcon = selectedServiceIconName
    ? serviceIcons[selectedServiceIconName as keyof typeof serviceIcons] ?? Wrench
    : Wrench;
  const matchingProfessionals = professionalListings
    .filter((professional) => normalizeMarketplaceText(professional.city) === normalizeMarketplaceText(city))
    .filter((professional) => professionalOffersService(professional, category))
    .sort((left, right) => right.rating - left.rating || right.experience - left.experience || right.jobs - left.jobs);
  const today = localDateValue(new Date());
  const availableVisitTimeSlots = visitDate === today
    ? visitTimeSlots.filter((slot) => currentTime === 0 || new Date(`${visitDate}T${slot.start}`).getTime() > currentTime)
    : visitTimeSlots;

  function beginRequest(professional: Professional & { email?: string }) {
    setSelected(professional);
    setDescription("");
    setPhone("");
    setVisitDate("");
    setVisitTime("");
    setAppointmentError("");
  }

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !account.role) return;
    const selectedSlot = visitTimeSlots.find((slot) => slot.start === visitTime);
    const scheduledDate = new Date(`${visitDate}T${visitTime}`);
    if (!visitDate || !selectedSlot || Number.isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
      setAppointmentError("Choose a future visit date and two-hour time window.");
      return;
    }
    const scheduledUntil = new Date(`${visitDate}T${selectedSlot.end}`);
    const request: ServiceRequest = {
      id: `CTG-${createDemoId().slice(0, 8).toUpperCase()}`,
      customerEmail: account.email,
      customerName: account.name,
      phone,
      category,
      description,
      address,
      city,
      pinCode,
      scheduledFor: scheduledDate.toISOString(),
      scheduledUntil: scheduledUntil.toISOString(),
      professionalId: selected.id,
      professionalEmail: selected.email ?? null,
      professionalName: selected.name,
      professionalBusiness: selected.business,
      visitFee: selected.price,
      repairFee: null,
      diagnosis: "",
      status: "submitted",
      createdAt: new Date().toISOString(),
    };
    onRequestsChange([request, ...requests]);
    setSelected(null);
    onTabChange("My Requests");
    onToast("Service request sent to the selected professional.");
  }

  function findAnotherProfessional(request: ServiceRequest) {
    onRequestChange(request.id, { status: "cancelled", followUpChoice: "find_another" });
    setCategory(request.category);
    setAddress(request.address ?? "");
    setCity(request.city);
    setPinCode(request.pinCode);
    setShowProfessionals(true);
    setQuery("");
    onTabChange("Find Professionals");
  }

  const ownRequests = requests.filter((request) => request.customerEmail === account.email);

  if (tab === "My Requests") {
    return (
      <div className="workspace-section">
        <div className="workspace-heading"><div><p className="auth-kicker">SERVICE TRACKING</p><h2>Your requests</h2><p className="muted">Cancel before a professional accepts; accepted visits continue through diagnosis and quote.</p></div><button className="btn btn-primary" onClick={() => onTabChange("Find Professionals")}>Find a professional</button></div>
        {ownRequests.length === 0 ? <EmptyState title="No service requests yet" body="Browse local professionals and request a visit when you are ready." /> : (
          <div className="workspace-list">
            {ownRequests.map((request) => (
              <CustomerRequestCard
                key={request.id}
                request={request}
                messages={messages}
                account={account}
                currentTime={currentTime}
                onRequestChange={onRequestChange}
                onFindAnother={findAnotherProfessional}
                onMessagesChange={onMessagesChange}
                onToast={onToast}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="workspace-section">
      {!category ? (
        <>
          <div className="workspace-heading"><div><p className="auth-kicker">SERVICE MARKETPLACE</p><h2>What do you need help with?</h2><p className="muted">Choose a service, share your location, then compare local professionals.</p></div><button className="btn btn-light" onClick={() => onTabChange("My Requests")}>My requests ({ownRequests.length})</button></div>
          <div className="market-search customer-service-search card">
            <label><Search size={17} /><input className="field" placeholder="Search for a service" value={query} onChange={(event) => { setQuery(event.target.value); setShowAllServices(false); }} /></label>
          </div>
          <div className="customer-service-grid" aria-label="Available services">
            {visibleServices.map(([serviceName, iconName]) => {
              const Icon = serviceIcons[iconName as keyof typeof serviceIcons] ?? Wrench;
              return (
                <button
                  type="button"
                  className="customer-service-tile"
                  key={serviceName}
                  onClick={() => { setCategory(serviceName); setShowProfessionals(false); }}
                >
                  <Icon size={28} strokeWidth={1.8} />
                  <span>{serviceName}</span>
                </button>
              );
            })}
            {filteredServices.length === 0 && <EmptyState title="No matching services" body="Try another service name." />}
          </div>
          {filteredServices.length > 6 && (
            <button
              type="button"
              className="btn btn-light customer-service-toggle"
              aria-expanded={showAllServices}
              onClick={() => setShowAllServices((expanded) => !expanded)}
            >
              {showAllServices ? "Show fewer services" : "Show more services"}
              <ChevronDown size={16} className={showAllServices ? "is-expanded" : ""} />
            </button>
          )}
          {!query.trim() && (
            <section className="customer-popular-services" aria-labelledby="customer-popular-heading">
              <div className="customer-popular-heading">
                <div>
                  <p className="auth-kicker">POPULAR PICKS</p>
                  <h3 id="customer-popular-heading">Popular services</h3>
                  <p className="muted">Quick picks for common CCTV and security needs.</p>
                </div>
              </div>
              <div className="customer-service-spotlights">
                {popularServiceSpotlights.map(({ name, icon, description }) => {
                  const Icon = serviceIcons[icon];
                  return (
                    <button
                      type="button"
                      className="customer-service-spotlight-card"
                      key={name}
                      onClick={() => { setCategory(name); setShowProfessionals(false); }}
                    >
                      <span className="customer-spotlight-art"><Icon size={34} strokeWidth={1.7} /></span>
                      <span className="customer-spotlight-copy">
                        <span className="customer-spotlight-label">POPULAR PICK</span>
                        <strong>{name}</strong>
                        <span>{description}</span>
                        <span className="customer-spotlight-link">Explore service <ArrowRight size={15} /></span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </>
      ) : (
        <section className={`customer-service-page${showProfessionals ? " customer-results-page" : ""}`}>
          {showProfessionals ? (
            <>
              <div className="workspace-heading customer-results-header">
                <div className="customer-service-summary">
                  <span className="customer-service-icon-highlight customer-service-icon-static"><SelectedServiceIcon size={28} strokeWidth={1.8} /></span>
                  <div><p className="auth-kicker">MATCHED PROFESSIONALS</p><h2>{category} in {city}</h2><p className="muted">{address}, {pinCode} · ranked by customer rating, then experience.</p></div>
                </div>
                <div className="customer-results-actions">
                  <button type="button" className="btn btn-light" onClick={() => setShowProfessionals(false)}>Edit location</button>
                  <button type="button" className="btn btn-light" onClick={() => { setCategory(""); setShowProfessionals(false); }}>All services</button>
                  <button type="button" className="btn btn-light" onClick={() => onTabChange("My Requests")}>My requests ({ownRequests.length})</button>
                </div>
              </div>
              <div className="customer-professional-results">
                <span className="badge">{matchingProfessionals.length} found</span>
                {matchingProfessionals.length === 0 ? <EmptyState title="No professionals found" body="No listed professional matches this service and city yet. Check the spelling or try another city." /> : (
                  <div className="professional-grid">
                    {matchingProfessionals.map((professional) => (
                      <article className="professional-card card" key={`${professional.id}-${professional.email ?? "demo"}`}>
                        <div className="professional-card-top">
                          <span className="professional-avatar">{professional.avatar}</span>
                          <span className={`badge ${professional.verified ? "" : "pending-badge"}`}>{professional.verified ? <><BadgeCheck size={13} /> Verified</> : "Verification pending"}</span>
                        </div>
                        <h3>{professional.name}</h3>
                        <p className="muted">{professional.business}</p>
                        <div className="professional-meta"><span>★ {professional.rating.toFixed(1)} rating</span><span>{professional.experience} years</span><span>{professional.jobs} jobs</span></div>
                        <p className="professional-location"><MapPin size={14} /> {professional.area}, {professional.city} · {professional.pinCode}</p>
                        <div className="professional-services">{professional.services.map((service) => <span className="badge" key={service}>{service}</span>)}</div>
                        <div className="previous-work"><b>Previous work</b>{professional.previousWork.length > 0 ? <ul>{professional.previousWork.map((work) => <li key={work}>{work}</li>)}</ul> : <p className="muted">No previous work shared yet.</p>}</div>
                        <div className="professional-card-footer">
                          <div><small>First visit</small><b>₹{professional.price}</b><small>{professional.available}</small></div>
                          <button type="button" className="btn btn-primary" onClick={() => beginRequest(professional)}>Choose professional</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="workspace-heading customer-service-page-heading">
                <div className="customer-service-page-intro">
                  <button type="button" className="btn btn-light" onClick={() => { setCategory(""); setShowProfessionals(false); }}>
                    <ArrowLeft size={16} /> All services
                  </button>
                  <div className="customer-service-title-row">
                    <span className="customer-service-icon-highlight"><SelectedServiceIcon size={30} strokeWidth={1.8} /></span>
                    <div><p className="auth-kicker">BOOK A SERVICE</p><h2>{category}</h2></div>
                  </div>
                  <p className="muted">Enter the visit location below to find available professionals.</p>
                </div>
                <button type="button" className="btn btn-light" onClick={() => onTabChange("My Requests")}>My requests ({ownRequests.length})</button>
              </div>
              <form className="customer-location-form card" onSubmit={(event) => { event.preventDefault(); setShowProfessionals(true); }}>
                <div>
                  <p className="auth-kicker">SERVICE LOCATION</p>
                  <p className="muted">Enter where you need the service. Professionals are matched by city and service.</p>
                </div>
                <label>Full address<input className="field" required autoComplete="street-address" placeholder="House / street / area" value={address} onChange={(event) => setAddress(event.target.value)} /></label>
                <div className="form-grid-two">
                  <label>City<input className="field" required autoComplete="address-level2" value={city} onChange={(event) => setCity(event.target.value)} /></label>
                  <label>PIN code<input className="field" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} title="Enter a 6-digit PIN code" autoComplete="postal-code" value={pinCode} onChange={(event) => setPinCode(event.target.value)} /></label>
                </div>
                <button className="btn btn-primary" type="submit">Show professionals <ArrowRight size={17} /></button>
              </form>
            </>
          )}
        </section>
      )}

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="request-dialog card" role="dialog" aria-modal="true" aria-labelledby="request-title">
            <button type="button" className="dialog-close" onClick={() => setSelected(null)} aria-label="Close">×</button>
            <p className="auth-kicker">SCHEDULE YOUR VISIT</p>
            <h2 id="request-title">{selected.name}</h2>
            <p className="muted">{selected.business} · {category}</p>
            <form className="dialog-form" onSubmit={submitRequest}>
              <label>What needs to be done?<textarea className="field dialog-textarea" required value={description} onChange={(event) => setDescription(event.target.value)} /></label>
              <div className="fee-hint"><b>Visit address</b><br />{address}, {city} · {pinCode}</div>
              <label>Choose visit date<input className="field" required type="date" min={today} value={visitDate} onChange={(event) => { setVisitDate(event.target.value); setVisitTime(""); setAppointmentError(""); }} /></label>
              <fieldset className="visit-time-picker">
                <legend>Choose a two-hour visit window</legend>
                {!visitDate ? <small className="muted">Select a date first to see available times.</small> : availableVisitTimeSlots.length === 0 ? <small className="muted">No times remain today. Choose another date.</small> : (
                  <div className="visit-time-grid">
                    {availableVisitTimeSlots.map((slot) => (
                      <button
                        type="button"
                        className={`visit-time-slot${visitTime === slot.start ? " selected" : ""}`}
                        key={slot.start}
                        aria-pressed={visitTime === slot.start}
                        onClick={() => { setVisitTime(slot.start); setAppointmentError(""); }}
                      >
                        {formatVisitTime(slot.start)} – {formatVisitTime(slot.end)}
                      </button>
                    ))}
                  </div>
                )}
              </fieldset>
              {appointmentError && <p className="form-notice" role="alert">{appointmentError}</p>}
              <label>Phone number<input className="field" required type="tel" pattern="[6-9][0-9]{9}" maxLength={10} title="Enter a valid 10-digit Indian mobile number" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
              <div className="fee-hint">First visit / diagnosis charge: <b>₹{selected.price}</b></div>
              <small className="muted">Demo only: requests and OTPs stay in this browser. No SMS or email is sent.</small>
              <button className="btn btn-primary auth-submit">Send visit request <ArrowRight size={17} /></button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function ProfessionalOnboarding({
  account,
  onSave,
}: {
  account: DemoAccount;
  onSave: (profile: DemoProfessionalProfile) => void;
}) {
  return (
    <main className="professional-onboarding">
      <header className="professional-onboarding-header"><Brand /></header>
      <section className="professional-onboarding-content">
        <p className="auth-kicker">PROFESSIONAL PROFILE · REQUIRED</p>
        <h1>Tell customers about your work</h1>
        <p className="muted">Add your services, visit charge and service area before your profile can appear in customer search.</p>
        <ProfessionalProfileForm account={account} onSave={onSave} />
      </section>
    </main>
  );
}

function ProfessionalProfileForm({
  account,
  profile,
  onSave,
}: {
  account: DemoAccount;
  profile?: DemoProfessionalProfile;
  onSave: (profile: DemoProfessionalProfile) => void;
}) {
  const [business, setBusiness] = useState(profile?.business ?? "");
  const [serviceNames, setServiceNames] = useState(profile?.services.join(", ") ?? "");
  const [experience, setExperience] = useState(String(profile?.experience ?? ""));
  const [city, setCity] = useState(profile?.city ?? "");
  const [area, setArea] = useState(profile?.area ?? "");
  const [pinCode, setPinCode] = useState(profile?.pinCode ?? "");
  const [visitCharge, setVisitCharge] = useState(profile ? String(profile.price) : "");
  const [previousWork, setPreviousWork] = useState(profile?.previousWork.join("\n") ?? "");
  const [availability, setAvailability] = useState(profile?.available ?? "Available today");
  const [error, setError] = useState("");

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedServices = serviceNames.split(",").map((service) => service.trim()).filter(Boolean);
    if (parsedServices.length === 0) {
      setError("Add at least one service so customers can find your profile.");
      return;
    }

    const names = account.name.trim().split(/\s+/);
    const savedProfile: DemoProfessionalProfile = {
      id: profile?.id ?? Number.parseInt(createDemoId().replaceAll("-", "").slice(0, 8), 16) + 10_000_000,
      email: account.email,
      name: account.name,
      business: business.trim(),
      city: city.trim(),
      area: area.trim(),
      pinCode: pinCode.trim(),
      experience: Number(experience),
      rating: profile?.rating ?? 0,
      jobs: profile?.jobs ?? 0,
      services: parsedServices,
      price: Number(visitCharge),
      diagnosisCount: profile?.diagnosisCount ?? 0,
      previousWork: previousWork.split(/\r?\n/).map((work) => work.trim()).filter(Boolean),
      verified: profile?.verified ?? false,
      avatar: names.map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      available: availability,
    };

    onSave(savedProfile);
  }

  return (
    <form className="card professional-profile-form" onSubmit={submitProfile}>
      <div className="profile-form-intro">
        <span className="professional-avatar">{account.name.slice(0, 2).toUpperCase()}</span>
        <div><b>{account.name}</b><small>{account.email}</small></div>
      </div>
      <label>Business or professional name<input className="field" required maxLength={100} value={business} onChange={(event) => setBusiness(event.target.value)} placeholder="e.g. Sharma CCTV Solutions" /></label>
      <label>Services you provide<input className="field" required list="professional-service-options" value={serviceNames} onChange={(event) => setServiceNames(event.target.value)} placeholder="Choose or enter services separated by commas" /><datalist id="professional-service-options">{serviceCatalog.map(([name]) => <option value={name} key={name} />)}</datalist><small className="muted">Enter one or more services, separated by commas.</small></label>
      <label>Years of experience<input className="field" required type="number" min="0" max="70" step="1" value={experience} onChange={(event) => setExperience(event.target.value)} /></label>
      <div className="form-grid-two">
        <label>City<input className="field" required maxLength={80} value={city} onChange={(event) => setCity(event.target.value)} /></label>
        <label>Area / locality<input className="field" required maxLength={100} value={area} onChange={(event) => setArea(event.target.value)} /></label>
      </div>
      <div className="form-grid-two">
        <label>PIN code<input className="field" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} title="Enter a 6-digit PIN code" value={pinCode} onChange={(event) => setPinCode(event.target.value)} /></label>
        <label>First visit / diagnosis charge (₹)<input className="field" required type="number" min="0" step="1" value={visitCharge} onChange={(event) => setVisitCharge(event.target.value)} /></label>
      </div>
      <label>Previous work or experience highlights<textarea className="field profile-work-input" value={previousWork} onChange={(event) => setPreviousWork(event.target.value)} placeholder={"One project per line (optional)\nExample: 4-camera home installation"} /></label>
      <label>Availability<select className="field" value={availability} onChange={(event) => setAvailability(event.target.value)}><option>Available today</option><option>Available tomorrow</option><option>Available this week</option><option>Not currently available</option></select></label>
      {error && <p className="form-notice" role="alert">{error}</p>}
      <button className="btn btn-primary">{profile ? "Save profile changes" : "Save profile and continue"} <ArrowRight size={17} /></button>
      <small className="muted">Your profile appears in customer search after you save. New profiles are marked as pending verification.</small>
    </form>
  );
}

function ProfessionalWorkspace({
  account, tab, requests, messages, profile, onProfileSave, onRequestChange, onMessagesChange, onToast,
}: {
  account: DemoAccount;
  tab: string;
  requests: ServiceRequest[];
  messages: DemoMessage[];
  profile: DemoProfessionalProfile;
  onProfileSave: (profile: DemoProfessionalProfile) => void;
  onRequestChange: (id: string, patch: Partial<ServiceRequest>) => void;
  onMessagesChange: (messages: DemoMessage[]) => void;
  onToast: (message: string) => void;
}) {
  if (tab === "My Profile") {
    return (
      <div className="workspace-section">
        <div className="workspace-heading"><div><p className="auth-kicker">PUBLIC PROFESSIONAL PROFILE</p><h2>Manage your customer listing</h2><p className="muted">Keep your services, visit charge and service area up to date.</p></div></div>
        <ProfessionalProfileForm account={account} profile={profile} onSave={(updatedProfile) => { onProfileSave(updatedProfile); onToast("Your professional profile has been updated."); }} />
      </div>
    );
  }

  const assignedRequests = requests.filter((request) => request.professionalEmail
    ? request.professionalEmail === account.email
    : request.professionalId === profile.id);
  const visibleRequests = assignedRequests.filter((request) => tab === "Service Requests" ? request.status === "submitted" : request.status !== "submitted" && request.status !== "cancelled");

  return (
    <div className="workspace-section">
      <div className="workspace-heading"><div><p className="auth-kicker">PROFESSIONAL WORKSPACE</p><h2>{tab === "Service Requests" ? "Incoming service requests" : "Accepted and active work"}</h2><p className="muted">Accept a request before the visit, add diagnosis and quote after inspection, then verify the customer OTP to finish the work.</p></div><span className="badge"><Wrench size={14} /> {profile.name}</span></div>
      {visibleRequests.length === 0 ? <EmptyState title={tab === "Service Requests" ? "No new requests" : "No active work"} body="New demo requests addressed to your profile will appear here." /> : (
        <div className="workspace-list">
          {visibleRequests.map((request) => (
            <ProfessionalRequestCard key={request.id} request={request} account={account} messages={messages} onRequestChange={onRequestChange} onMessagesChange={onMessagesChange} onToast={onToast} />
          ))}
        </div>
      )}
    </div>
  );
}

function CustomerRequestCard({
  request, messages, account, currentTime, onRequestChange, onFindAnother, onMessagesChange, onToast,
}: {
  request: ServiceRequest;
  messages: DemoMessage[];
  account: DemoAccount;
  currentTime: number;
  onRequestChange: (id: string, patch: Partial<ServiceRequest>) => void;
  onFindAnother: (request: ServiceRequest) => void;
  onMessagesChange: (messages: DemoMessage[]) => void;
  onToast: (message: string) => void;
}) {
  const [billOpen, setBillOpen] = useState(false);
  const [jsPdfConstructor, setJsPdfConstructor] = useState<typeof import("jspdf").jsPDF | null>(null);
  const [pdfLoadError, setPdfLoadError] = useState("");
  const canAcceptQuote = request.status === "diagnosed";
  const canCancel = request.status === "submitted";
  const total = request.visitFee + (request.repairFee ?? 0);
  const followUpDue = request.status === "submitted"
    && !request.followUpChoice
    && currentTime - new Date(request.createdAt).getTime() >= 24 * 60 * 60 * 1000;

  useEffect(() => {
    if (!billOpen || jsPdfConstructor) return;
    let active = true;
    import("jspdf").then(({ jsPDF }) => {
      if (active) setJsPdfConstructor(() => jsPDF);
    }).catch((error: unknown) => {
      console.error("Could not load the service bill PDF generator.", error);
      if (active) setPdfLoadError("Could not prepare the PDF download. Close the bill and try again.");
    });
    return () => {
      active = false;
    };
  }, [billOpen, jsPdfConstructor]);

  function downloadBillPdf() {
    if (!jsPdfConstructor) return;
    try {
      const pdf = new jsPdfConstructor({ format: "a4", unit: "mm" });
      const margin = 18;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const contentWidth = pageWidth - margin * 2;
      let y = 20;

      function addPdfText(
        text: string,
        fontSize = 10,
        fontStyle: "normal" | "bold" = "normal",
        color: [number, number, number] = [67, 81, 72],
      ) {
        pdf.setFont("helvetica", fontStyle);
        pdf.setFontSize(fontSize);
        pdf.setTextColor(...color);
        const lines = pdf.splitTextToSize(text, contentWidth);
        const lineHeight = fontSize * 0.45;
        if (y + lines.length * lineHeight > 280) {
          pdf.addPage();
          y = 20;
        }
        pdf.text(lines, margin, y);
        y += lines.length * lineHeight + 3;
      }

      const formatAmount = (amount: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(amount);
      addPdfText("SERVICE BILL", 9, "bold", [84, 114, 97]);
      addPdfText("Completed work invoice", 18, "bold", [36, 86, 64]);
      addPdfText(`Bill no.: ${request.id}`, 10, "bold");
      addPdfText(`Service provider: ${request.professionalName} · ${request.professionalBusiness ?? request.professionalName}`);
      addPdfText(`Customer: ${request.customerName} · ${request.customerEmail} · ${request.phone}`);
      addPdfText(`Service address: ${request.address ? `${request.address}, ` : ""}${request.city}, ${request.pinCode}`);
      addPdfText(`Visit window: ${request.scheduledFor ? formatVisitWindow(request.scheduledFor, request.scheduledUntil) : new Date(request.completedAt ?? request.createdAt).toLocaleString()}`);
      addPdfText(`Bill issued: ${new Date(request.completedAt ?? request.createdAt).toLocaleString()}`);
      addPdfText(`Service: ${request.category}`);
      addPdfText("Work requested", 10, "bold", [36, 86, 64]);
      addPdfText(request.description);
      addPdfText(`Work performed by ${request.professionalName}`, 10, "bold", [36, 86, 64]);
      addPdfText(request.diagnosis || "Service completed as requested.");
      addPdfText(`Visit and diagnosis: INR ${formatAmount(request.visitFee)}`);
      addPdfText(`Repair / service work: INR ${formatAmount(request.repairFee ?? 0)}`);
      addPdfText(`Total due: INR ${formatAmount(total)}`, 12, "bold", [36, 86, 64]);
      addPdfText("Demo bill only; no tax or payment was processed.", 9);
      const pdfUrl = URL.createObjectURL(pdf.output("blob"));
      const downloadLink = document.createElement("a");
      downloadLink.href = pdfUrl;
      downloadLink.download = `CCTV-Tech-Guru-${request.id}.pdf`;
      downloadLink.style.display = "none";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000);
      onToast("Your bill PDF download has started.");
    } catch (error) {
      console.error("Could not generate the service bill PDF.", error);
      onToast("Could not download the bill PDF. Please try again.");
    }
  }

  return (
    <article className="workflow-card card">
      <div className="workflow-card-header"><div><span className="auth-kicker">{request.id}</span><h3>{request.category}</h3><p className="muted">{request.professionalName} · {request.city} {request.pinCode}</p></div><StatusPill status={request.status} /></div>
      <p className="workflow-description">{request.description}</p>
      <div className="workflow-facts"><span><MapPin size={14} /> {request.address ? `${request.address}, ` : ""}{request.city}, {request.pinCode}</span>{request.scheduledFor && <span><CalendarDays size={14} /> {formatVisitWindow(request.scheduledFor, request.scheduledUntil)}</span>}<span>First visit: ₹{request.visitFee}</span>{request.status !== "submitted" && request.status !== "cancelled" && <span>Professional contact: {request.phone}</span>}</div>
      {followUpDue && (
        <div className="request-update request-follow-up" role="status">
          <b>No response after 24 hours</b>
          <span>Would you like to keep waiting for {request.professionalName}, or find another professional? This demo shows the reminder here; it cannot send email.</span>
          <div className="request-follow-up-actions">
            <button type="button" className="btn btn-light" onClick={() => { onRequestChange(request.id, { followUpChoice: "keep_live" }); onToast("Your request will remain open."); }}>Keep request live</button>
            <button type="button" className="btn btn-primary" onClick={() => onFindAnother(request)}>Find another professional</button>
          </div>
        </div>
      )}
      {request.diagnosis && <div className="diagnosis-box"><b>Professional diagnosis</b><p>{request.diagnosis}</p><div>Repair quote: <b>₹{request.repairFee}</b></div></div>}
      {request.status === "accepted" && <div className="request-update" role="status"><b>Professional accepted your request.</b><span>Your visit is being arranged. The ₹{request.visitFee} visit charge applies; cancellation is no longer available.</span></div>}
      {request.status === "visited" && <div className="request-update" role="status"><b>Professional marked the visit complete.</b><span>Your diagnosis and repair estimate are being prepared.</span></div>}
      {request.status === "diagnosed" && <div className="request-update" role="status"><b>Your diagnosis and repair quote are ready.</b><span>Review the quote below and accept it if you want to proceed.</span></div>}
      {request.status === "quote_accepted" && <div className="request-update" role="status"><b>Repair approved.</b><span>The professional can now proceed with the quoted work.</span></div>}
      {request.status === "awaiting_otp" && (
        <div className="request-update request-otp" role="status">
          <b>Completion OTP</b>
          <span>Share this code with {request.professionalName} after checking the completed work.</span>
          <strong className="demo-otp-code">{request.completionOtp ?? "OTP unavailable"}</strong>
          <div className="otp-delivery-preview">
            <span><MessageCircle size={14} /> Message added to this request chat</span>
            <span><MessageCircle size={14} /> SMS preview for {request.phone}</span>
            <span><Mail size={14} /> Email preview for {request.customerEmail}</span>
          </div>
          <small>Demo only: SMS and email previews are not sent externally.</small>
        </div>
      )}
      {request.status === "completed" && (
        <div className="request-update" role="status">
          <b>Work completion verified.</b>
          <span>Your itemized bill is ready.</span>
          <button type="button" className="btn btn-primary" onClick={() => { setPdfLoadError(""); setBillOpen(true); }}>View bill</button>
        </div>
      )}
      {canAcceptQuote && (
        <div className="invoice-box">
          <b>Review your quote</b>
          <div className="invoice-row"><span>Visit and diagnosis</span><span>₹{request.visitFee}</span></div>
          <div className="invoice-row"><span>Repair work</span><span>₹{request.repairFee}</span></div>
          <div className="invoice-total"><span>Customer total</span><b>₹{total}</b></div>
          <small>Demo amount only; no payment is processed.</small>
          <button type="button" className="btn btn-primary" onClick={() => { onRequestChange(request.id, { status: "quote_accepted" }); onToast("Quote accepted. The professional can now complete the work."); }}>Accept quote</button>
        </div>
      )}
      {billOpen && request.status === "completed" && (
        <div className="modal-backdrop service-bill-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setBillOpen(false); }}>
          <section className="request-dialog service-bill-dialog card" role="dialog" aria-modal="true" aria-labelledby={`bill-title-${request.id}`}>
            <button type="button" className="dialog-close" onClick={() => setBillOpen(false)} aria-label="Close bill">×</button>
            <section className="invoice-box service-invoice">
              <div className="service-invoice-heading">
                <div><p className="auth-kicker">SERVICE BILL</p><h3 id={`bill-title-${request.id}`}>Completed work invoice</h3></div>
                <span><b>Bill no.</b><br />{request.id}</span>
              </div>
              <div className="service-invoice-parties">
                <div className="service-invoice-party"><small>Service provider</small><b>{request.professionalName}</b><span>{request.professionalBusiness ?? request.professionalName}</span></div>
                <div className="service-invoice-party"><small>Customer</small><b>{request.customerName}</b><span>{request.customerEmail}</span><span>{request.phone}</span></div>
              </div>
              <div className="service-invoice-details">
                <div><small>Service address</small><span>{request.address ? `${request.address}, ` : ""}{request.city}, {request.pinCode}</span></div>
                <div><small>Visit window</small><span>{request.scheduledFor ? formatVisitWindow(request.scheduledFor, request.scheduledUntil) : new Date(request.completedAt ?? request.createdAt).toLocaleString()}</span></div>
                <div><small>Bill issued</small><span>{new Date(request.completedAt ?? request.createdAt).toLocaleString()}</span></div>
                <div><small>Service</small><span>{request.category}</span></div>
              </div>
              <div className="service-invoice-work">
                <b>Work requested</b><p>{request.description}</p>
                <b>Work performed by {request.professionalName}</b><p>{request.diagnosis || "Service completed as requested."}</p>
              </div>
              <div className="invoice-row"><span>Visit and diagnosis</span><span>₹{request.visitFee}</span></div>
              <div className="invoice-row"><span>Repair / service work</span><span>₹{request.repairFee ?? 0}</span></div>
              <div className="invoice-total"><span>Total due</span><b>₹{total}</b></div>
              <small>Demo bill only; no tax or payment was processed.</small>
              <div className="service-invoice-actions">
                <button type="button" className="btn btn-primary" onClick={downloadBillPdf} disabled={!jsPdfConstructor}>
                  {jsPdfConstructor ? "Download bill PDF" : "Preparing PDF..."}
                </button>
                {pdfLoadError && <small className="form-notice" role="alert">{pdfLoadError}</small>}
              </div>
            </section>
          </section>
        </div>
      )}
      {canCancel && <button type="button" className="text-button danger-text" onClick={() => { onRequestChange(request.id, { status: "cancelled" }); onToast("Request cancelled before professional acceptance."); }}>Cancel request</button>}
      {request.status !== "cancelled" && <MessageThread request={request} account={account} messages={messages} onMessagesChange={onMessagesChange} />}
    </article>
  );
}

function ProfessionalRequestCard({
  request, account, messages, onRequestChange, onMessagesChange, onToast,
}: {
  request: ServiceRequest;
  account: DemoAccount;
  messages: DemoMessage[];
  onRequestChange: (id: string, patch: Partial<ServiceRequest>) => void;
  onMessagesChange: (messages: DemoMessage[]) => void;
  onToast: (message: string) => void;
}) {
  const [diagnosis, setDiagnosis] = useState(request.diagnosis);
  const [repairFee, setRepairFee] = useState(request.repairFee?.toString() ?? "");
  const [completionOtpInput, setCompletionOtpInput] = useState("");
  const [completionOtpError, setCompletionOtpError] = useState("");

  function submitDiagnosis(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(repairFee);
    if (!Number.isFinite(amount) || amount < 0) return;
    onRequestChange(request.id, { diagnosis, repairFee: amount, status: "diagnosed" });
    onToast("Diagnosis and repair quote sent to the customer.");
  }

  function requestCompletionOtp() {
    const otp = createDemoOtp();
    const message: DemoMessage = {
      id: createDemoId(),
      requestId: request.id,
      senderEmail: "system@cctvtechguru.demo",
      senderName: "CCTV Tech Guru",
      recipientEmail: request.customerEmail,
      body: `Your work completion OTP is ${otp}. Share this code with ${request.professionalName} to confirm the work is finished.`,
      createdAt: new Date().toISOString(),
    };
    onMessagesChange([...messages, message]);
    onRequestChange(request.id, { status: "awaiting_otp", completionOtp: otp });
    onToast("A demo OTP is now visible to the customer for completion verification.");
  }

  function verifyCompletionOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (completionOtpInput !== request.completionOtp) {
      setCompletionOtpError("OTP shared is wrong. Ask the customer to confirm the code.");
      return;
    }
    onRequestChange(request.id, { status: "completed", completedAt: new Date().toISOString() });
    onToast("OTP verified. Work marked complete.");
  }

  return (
    <article className="workflow-card card">
      <div className="workflow-card-header"><div><span className="auth-kicker">{request.id}</span><h3>{request.category}</h3><p className="muted">Requested by {request.customerName} · {request.createdAt.slice(0, 10)}</p></div><StatusPill status={request.status} /></div>
      <p className="workflow-description">{request.description}</p>
      <div className="workflow-facts"><span><MapPin size={14} /> {request.address ? `${request.address}, ` : ""}{request.city}, {request.pinCode}</span>{request.scheduledFor && <span><CalendarDays size={14} /> Visit: {formatVisitWindow(request.scheduledFor, request.scheduledUntil)}</span>}<span>Customer phone: <b>{request.phone}</b></span><span>Visit charge: ₹{request.visitFee}</span></div>
      {request.status === "submitted" && <button type="button" className="btn btn-primary" onClick={() => { onRequestChange(request.id, { status: "accepted" }); onToast("Request accepted. Cancellation is now locked."); }}>Accept request</button>}
      {request.status === "accepted" && <button type="button" className="btn btn-primary" onClick={() => { onRequestChange(request.id, { status: "visited" }); onToast("Visit marked complete. Add your diagnosis and repair quote."); }}>Mark visit complete</button>}
      {request.status === "visited" && (
        <form className="diagnosis-form" onSubmit={submitDiagnosis}>
          <label>Diagnosis<textarea className="field dialog-textarea" required value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} /></label>
          <label>Repair charge (₹)<input className="field" required type="number" min="0" step="1" value={repairFee} onChange={(event) => setRepairFee(event.target.value)} /></label>
          <button className="btn btn-primary">Send diagnosis and quote</button>
        </form>
      )}
      {request.status === "quote_accepted" && (
        <div className="invoice-box">
          <b>Customer accepted the quote</b>
          <div className="invoice-row"><span>Visit and diagnosis</span><span>₹{request.visitFee}</span></div>
          <div className="invoice-row"><span>Repair work</span><span>₹{request.repairFee}</span></div>
          <div className="invoice-total"><span>Customer bill</span><b>₹{request.visitFee + (request.repairFee ?? 0)}</b></div>
          <div className="invoice-row"><span>Your platform charge</span><b>₹{platformFee}</b></div>
          <small>Illustrative demo charge only. No money is transferred.</small>
          <button type="button" className="btn btn-primary" onClick={requestCompletionOtp}>Work done · request customer OTP</button>
        </div>
      )}
      {request.status === "diagnosed" && <div className="fee-hint">Quote sent: ₹{request.repairFee}. Waiting for customer approval.</div>}
      {request.status === "awaiting_otp" && (
        <form className="otp-verify-form professional-otp-form" onSubmit={verifyCompletionOtp}>
          <label>Enter the OTP shown to the customer<input className="field" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={completionOtpInput} onChange={(event) => { setCompletionOtpInput(event.target.value); setCompletionOtpError(""); }} /></label>
          <button className="btn btn-primary">Verify OTP and mark work done</button>
          {completionOtpError && <small className="otp-error" role="alert">{completionOtpError}</small>}
          <small>Ask the customer for the code. It is not shown in the professional account.</small>
        </form>
      )}
      {request.status === "completed" && <div className="fee-hint">Work completed · ₹{request.repairFee} repair charge · ₹{platformFee} demo platform charge.</div>}
      <MessageThread request={request} account={account} messages={messages} onMessagesChange={onMessagesChange} />
    </article>
  );
}

function MessageThread({
  request, account, messages, onMessagesChange,
}: {
  request: ServiceRequest;
  account: DemoAccount;
  messages: DemoMessage[];
  onMessagesChange: (messages: DemoMessage[]) => void;
}) {
  const [body, setBody] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const title = account.role === "customer" ? "Chat with the professional" : "Chat with the customer";
  const thread = messages.filter((message) => message.requestId === request.id
    && (!message.recipientEmail || message.recipientEmail === account.email));

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanBody = body.trim();
    if (!cleanBody) return;
    const message: DemoMessage = {
      id: createDemoId(),
      requestId: request.id,
      senderEmail: account.email,
      senderName: account.name,
      body: cleanBody,
      createdAt: new Date().toISOString(),
    };
    onMessagesChange([...messages, message]);
    setBody("");
  }

  return (
    <div className="message-thread">
      <button
        type="button"
        className="message-thread-toggle"
        aria-expanded={isOpen}
        aria-controls={`message-thread-content-${request.id}`}
        onClick={() => setIsOpen((open) => !open)}
      >
        <MessageCircle size={15} />
        <span>{title}</span>
        {thread.length > 0 && <span className="message-thread-count">{thread.length}</span>}
        <ChevronDown size={14} className={isOpen ? "message-thread-chevron open" : "message-thread-chevron"} />
      </button>
      {isOpen && (
        <div className="message-thread-content" id={`message-thread-content-${request.id}`}>
          <small className="message-thread-note">Demo messages are stored in this browser</small>
          <div className="message-list">
            {thread.length === 0 ? <p className="muted message-empty">No messages yet.</p> : thread.map((message) => (
              <div className={`message-bubble${message.senderEmail === account.email ? " mine" : ""}`} key={message.id}>
                <b>{message.senderName}</b><p>{message.body}</p>
              </div>
            ))}
          </div>
          <form className="message-form" onSubmit={sendMessage}>
            <input className="field" aria-label="Message" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a message…" />
            <button type="submit" className="btn btn-light" aria-label="Send message"><ArrowRight size={16} /></button>
          </form>
        </div>
      )}
    </div>
  );
}

function EmployerWorkspace({
  account, tab, jobs, applications, subscribed, subscribedUntil, onTabChange, onJobsChange, onDeleteJob, onSubscribed, onToast,
}: {
  account: DemoAccount;
  tab: string;
  jobs: DemoJob[];
  applications: DemoApplication[];
  subscribed: boolean;
  subscribedUntil: number | null;
  onTabChange: (tab: string) => void;
  onJobsChange: (jobs: DemoJob[]) => void;
  onDeleteJob: (jobId: string) => void;
  onSubscribed: () => void;
  onToast: (message: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState("");
  const [query, setQuery] = useState("");
  const [resumeUrls, setResumeUrls] = useState<Record<string, string>>({});
  const [resumeErrors, setResumeErrors] = useState<Record<string, string>>({});
  const [applicantJobId, setApplicantJobId] = useState<string | null>(null);
  const resumeUrlsRef = useRef<string[]>([]);

  useEffect(() => () => {
    resumeUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  async function viewResume(application: DemoApplication) {
    if (!application.resumeId) return;
    setResumeErrors((current) => ({ ...current, [application.id]: "" }));
    try {
      const resume = await getDemoResume(application.resumeId);
      if (!resume) throw new Error("The uploaded resume is not available in this browser.");
      const url = URL.createObjectURL(resume);
      resumeUrlsRef.current.push(url);
      setResumeUrls((current) => ({ ...current, [application.id]: url }));
    } catch (error) {
      setResumeErrors((current) => ({
        ...current,
        [application.id]: error instanceof Error ? error.message : "The resume could not be opened.",
      }));
    }
  }

  function postJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subscribed) return;
    const job: DemoJob = {
      id: createDemoId(),
      employerEmail: account.email,
      company: account.name,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
    };
    onJobsChange([job, ...jobs]);
    setTitle("");
    setDescription("");
    setLocation("");
    setSkills("");
    onToast("Demo job post is now visible to job seekers.");
  }

  if (tab === "Employer Plan") {
    return <EmployerPlan subscribed={subscribed} subscribedUntil={subscribedUntil} onSubscribed={onSubscribed} />;
  }

  if (tab === "Post a Job" && !subscribed) {
    return <div className="workspace-section"><div className="workspace-heading"><div><p className="auth-kicker">EMPLOYER PLAN</p><h2>Activate a plan to post a vacancy</h2><p className="muted">The annual employer plan is required before demo job posts can be published.</p></div></div><EmployerPlan subscribed={false} subscribedUntil={null} onSubscribed={onSubscribed} /></div>;
  }

  if (tab === "Post a Job") {
    return (
      <div className="workspace-section">
        <div className="workspace-heading"><div><p className="auth-kicker">NEW VACANCY</p><h2>Post a job</h2><p className="muted">Job seekers can find your post by role, skills and location.</p></div></div>
        <form className="card employer-form" onSubmit={postJob}>
          <label>Job title<input className="field" required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
          <label>Requirements and details<textarea className="field dialog-textarea" required value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <label>City or work location<input className="field" required value={location} onChange={(event) => setLocation(event.target.value)} /></label>
          <label>Skills (comma separated)<input className="field" required value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="CCTV, networking, wiring" /></label>
          <button className="btn btn-primary">Publish job post <ArrowRight size={17} /></button>
        </form>
      </div>
    );
  }

  if (tab === "Applicants") {
    const jobIds = new Set(jobs.map((job) => job.id));
    const selectedJob = jobs.find((job) => job.id === applicantJobId);
    const ownApplications = applications.filter((application) =>
      jobIds.has(application.jobId) && (!applicantJobId || application.jobId === applicantJobId),
    );
    return (
      <div className="workspace-section">
        <div className="workspace-heading">
          <div>
            <p className="auth-kicker">APPLICANTS</p>
            <h2>{selectedJob ? `Applicants for ${selectedJob.title}` : applicantJobId ? "Applicants for this post" : "People who applied"}</h2>
            <p className="muted">{selectedJob ? "Review candidates for this job post." : "Review candidate details and contact applicants you are interested in."}</p>
          </div>
          {applicantJobId && <button type="button" className="btn btn-light" onClick={() => setApplicantJobId(null)}>View all applicants</button>}
        </div>
        {ownApplications.length === 0 ? <EmptyState title={applicantJobId ? "No applicants for this job yet" : "No applicants yet"} body={applicantJobId ? "Applicants to this post will appear here." : "Applicants will appear when job seekers apply to one of your open jobs."} /> : (
          <div className="workspace-list">{ownApplications.map((application) => {
            const job = jobs.find((entry) => entry.id === application.jobId);
            const resumeUrl = resumeUrls[application.id];
            return (
              <article className="workflow-card card" key={application.id}>
                <div className="workflow-card-header"><div><span className="auth-kicker">{job?.title ?? "Job application"}</span><h3>{application.candidateName}</h3><p className="muted">{application.candidateEmail}</p></div><span className="badge">New applicant</span></div>
                <div className="workflow-facts"><span><FileText size={14} /> Resume: {application.resumeName || "Not provided"}</span><span>Phone: {application.phone}</span><span>Location: {application.city}</span></div>
                <p>{application.experience} experience · Skills: {application.skills.join(", ")}</p>
                {application.resumeId ? (
                  <div className="applicant-resume">
                    {resumeUrl ? (
                      <>
                        <iframe className="resume-preview" src={resumeUrl} title={`${application.candidateName} resume`} />
                        <a className="btn btn-light" href={resumeUrl} target="_blank" rel="noreferrer">Open PDF in new tab</a>
                      </>
                    ) : (
                      <button type="button" className="btn btn-light" onClick={() => void viewResume(application)}>View uploaded PDF</button>
                    )}
                    {resumeErrors[application.id] && <p className="form-notice" role="alert">{resumeErrors[application.id]}</p>}
                  </div>
                ) : <p className="muted">This application has no PDF attached. Ask the applicant to upload a resume and apply again.</p>}
                <a className="btn btn-light" href={`mailto:${application.candidateEmail}`}>Contact applicant</a>
              </article>
            );
          })}</div>
        )}
      </div>
    );
  }

  const visibleJobs = jobs.filter((job) => `${job.title} ${job.location} ${job.skills.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="workspace-section">
      <div className="workspace-heading"><div><p className="auth-kicker">EMPLOYER JOBS</p><h2>Your job posts</h2><p className="muted">Manage published roles and check who has applied.</p></div><button className="btn btn-primary" onClick={() => onTabChange("Post a Job")}>+ Post a job</button></div>
      {!subscribed && <div className="notice-banner">Employer posts require the ₹999 per year plan plus applicable tax. <Link href="/pricing">View employer plan</Link></div>}
      <div className="market-search card"><label><Search size={17} /><input className="field" placeholder="Search title, skill or location" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
      {visibleJobs.length === 0 ? <EmptyState title="No job posts yet" body="Activate your employer plan and publish your first vacancy." /> : <div className="workspace-list">{visibleJobs.map((job) => {
        const applicantCount = applications.filter((application) => application.jobId === job.id).length;
        return (
          <article className="workflow-card card" key={job.id}>
            <div className="workflow-card-header"><div><span className="auth-kicker">OPEN POSITION</span><h3>{job.title}</h3><p className="muted">{job.company} · {job.location}</p></div><span className="badge">Active</span></div>
            <p>{job.description}</p>
            <div className="job-skill-tags">{job.skills.map((skill) => <span className="job-skill-chip" key={skill}>{skill}</span>)}</div>
            <div className="workflow-card-footer">
              <span>{applicantCount} applicants</span>
              <button
                type="button"
                className="btn btn-light"
                onClick={() => {
                  setApplicantJobId(job.id);
                  onTabChange("Applicants");
                }}
              >
                View applicants
              </button>
              <button
                type="button"
                className="btn btn-light"
                aria-label={`Delete ${job.title}`}
                onClick={() => {
                  const impact = applicantCount > 0 ? ` Its ${applicantCount} application(s) will also be deleted.` : "";
                  if (window.confirm(`Delete "${job.title}"?${impact} This cannot be undone.`)) onDeleteJob(job.id);
                }}
              >
                <Trash2 size={16} /> Delete post
              </button>
            </div>
          </article>
        );
      })}</div>}
    </div>
  );
}

function EmployerPlan({ subscribed, subscribedUntil, onSubscribed }: { subscribed: boolean; subscribedUntil: number | null; onSubscribed: () => void }) {
  return (
    <section className="employer-plan-card card">
      <span className="plan-icon"><BriefcaseBusiness size={22} /></span>
      <p className="auth-kicker">EMPLOYERS ONLY · ANNUAL</p>
      <h2>Find the people your business needs.</h2>
      <div className="plan-price">₹999 <small>/ year</small></div>
      <p className="muted">Applicable tax is added at checkout. Post vacancies, review applicants and contact the candidates you shortlist.</p>
      <ul><li><Check size={16} /> Publish job requirements</li><li><Check size={16} /> Review applicant profiles</li><li><Check size={16} /> Connect directly with candidates</li></ul>
      {subscribed ? <div className="notice-banner"><Check size={16} /> Demo plan active until {subscribedUntil ? new Date(subscribedUntil).toLocaleDateString() : "expiry"}. No payment was collected.</div> : <button type="button" className="btn btn-primary" onClick={onSubscribed}>Activate demo plan <ArrowRight size={17} /></button>}
      <small className="plan-disclaimer">Demo only: no tax calculation, payment or subscription charge is processed.</small>
    </section>
  );
}

function JobSeekerWorkspace({
  account, tab, jobs, applications, profile, onProfileChange, onApplicationsChange, onToast, onTabChange,
}: {
  account: DemoAccount;
  tab: string;
  jobs: DemoJob[];
  applications: DemoApplication[];
  profile: JobSeekerProfile;
  onProfileChange: (profile: JobSeekerProfile) => void;
  onApplicationsChange: (applications: DemoApplication[]) => void;
  onToast: (message: string) => void;
  onTabChange: (tab: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedJob, setSelectedJob] = useState<DemoJob | null>(null);
  const [resumeError, setResumeError] = useState("");
  const [resumeUploading, setResumeUploading] = useState(false);
  const ownApplications = applications.filter((application) => application.candidateEmail === account.email);

  useEffect(() => {
    if (!selectedJob) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, [selectedJob]);

  function updateProfile<K extends keyof JobSeekerProfile>(key: K, value: JobSeekerProfile[K]) {
    onProfileChange({ ...profile, [key]: value });
  }

  async function uploadResume(file: File | undefined) {
    if (!file) return;
    setResumeError("");
    setResumeUploading(true);
    try {
      const resumeId = await saveDemoResume(file);
      onProfileChange({ ...profile, resumeName: file.name, resumeId });
    } catch (error) {
      setResumeError(error instanceof Error ? error.message : "The PDF resume could not be saved.");
    } finally {
      setResumeUploading(false);
    }
  }

  function apply(job: DemoJob) {
    if (!profile.name.trim() || !profile.phone.trim() || !profile.city.trim() || !profile.resumeName.trim() || !profile.resumeId) {
      setSelectedJob(null);
      setNotice("Complete your name, phone, city and upload your PDF resume in My Profile before applying.");
      onTabChange("My Profile");
      return;
    }
    if (ownApplications.some((application) => application.jobId === job.id)) {
      setNotice("You have already applied to this role.");
      return;
    }
    const application: DemoApplication = {
      id: createDemoId(),
      jobId: job.id,
      candidateEmail: account.email,
      candidateName: profile.name,
      phone: profile.phone,
      city: profile.city,
      experience: profile.experience || "Not specified",
      skills: profile.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      resumeName: profile.resumeName,
      resumeId: profile.resumeId,
      createdAt: new Date().toISOString(),
    };
    onApplicationsChange([application, ...applications]);
    setSelectedJob(null);
    setNotice("");
    onToast(`Application sent to ${job.company}.`);
  }

  if (tab === "My Profile") {
    return (
      <div className="workspace-section">
        <div className="workspace-heading"><div><p className="auth-kicker">JOB SEEKER PROFILE</p><h2>Your application details</h2><p className="muted">Employers see these details when you apply.</p></div></div>
        <form className="card employer-form" onSubmit={(event) => { event.preventDefault(); onToast("Your demo profile is saved."); }}>
          <label>Full name<input className="field" required value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} /></label>
          <label>Email address<input className="field" type="email" readOnly value={account.email} /></label>
          <label>Phone number<input className="field" required type="tel" value={profile.phone} onChange={(event) => updateProfile("phone", event.target.value)} /></label>
          <label>City / preferred location<input className="field" required value={profile.city} onChange={(event) => updateProfile("city", event.target.value)} /></label>
          <label>Experience<input className="field" value={profile.experience} onChange={(event) => updateProfile("experience", event.target.value)} placeholder="e.g. 2 years" /></label>
          <label>Skills<input className="field" value={profile.skills} onChange={(event) => updateProfile("skills", event.target.value)} placeholder="CCTV, wiring, networking" /></label>
          <label>Resume PDF<input className="field resume-input" type="file" accept="application/pdf,.pdf" onChange={(event) => { void uploadResume(event.target.files?.[0]); }} /></label>
          {resumeUploading && <small className="muted">Saving resume PDF…</small>}
          {profile.resumeName && <small className="muted">{profile.resumeId ? "Uploaded" : "Please upload again"}: {profile.resumeName}</small>}
          <small className="muted">PDF files up to 10 MB are saved in this browser and can be viewed by employers using the same browser.</small>
          {resumeError && <p className="form-notice" role="alert">{resumeError}</p>}
          {notice && <p className="form-notice" role="alert">{notice}</p>}
          <button className="btn btn-primary">Save profile</button>
        </form>
      </div>
    );
  }

  if (tab === "My Applications") {
    return <div className="workspace-section"><div className="workspace-heading"><div><p className="auth-kicker">APPLICATION TRACKER</p><h2>Your applications</h2><p className="muted">Every application includes the profile details and resume filename you saved.</p></div><button className="btn btn-light" onClick={() => onTabChange("Find Jobs")}>Find jobs</button></div>{ownApplications.length === 0 ? <EmptyState title="No applications yet" body="Complete your profile and apply to a job to see it here." /> : <div className="workspace-list">{ownApplications.map((application) => { const job = jobs.find((entry) => entry.id === application.jobId); return <article className="workflow-card card" key={application.id}><div className="workflow-card-header"><div><span className="auth-kicker">{application.createdAt.slice(0, 10)}</span><h3>{job?.title ?? "Job opening"}</h3><p className="muted">{job?.company ?? "Employer"}</p></div><span className="badge">Submitted</span></div><p>{job?.location}</p><div className="workflow-facts"><span><FileText size={14} /> {application.resumeName}</span><span>{application.experience}</span><span>{application.city}</span></div></article>; })}</div>}</div>;
  }

  const filteredJobs = jobs.filter((job) => `${job.title} ${job.company} ${job.location} ${job.skills.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="workspace-section">
      <div className="workspace-heading"><div><p className="auth-kicker">CAREER MARKETPLACE</p><h2>Find a job that fits</h2><p className="muted">Search roles by work, skills, company or city. Applying is free.</p></div><button className="btn btn-light" onClick={() => onTabChange("My Applications")}>My applications ({ownApplications.length})</button></div>
      {notice && <p className="form-notice" role="alert">{notice}</p>}
      <div className="market-search card"><label><Search size={17} /><input className="field" placeholder="Job title, skill, company or city" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
      {filteredJobs.length === 0 ? <EmptyState title="No matching jobs" body="Try a broader keyword or another location." /> : (
        <div className="workspace-list">
          {filteredJobs.map((job) => {
            const hasApplied = ownApplications.some((application) => application.jobId === job.id);
            return (
              <article className="workflow-card job-listing-card card" key={job.id}>
                <div className="workflow-card-header">
                  <div><span className="auth-kicker">OPEN POSITION</span><h3>{job.title}</h3><p className="muted">{job.company} · {job.location}</p></div>
                  <span className="badge">Free to apply</span>
                </div>
                <div className="job-skill-tags">
                  {job.skills.slice(0, 4).map((skill) => <span className="job-skill-chip" key={skill}>{skill}</span>)}
                  {job.skills.length > 4 && <span className="job-skill-more">+{job.skills.length - 4} more</span>}
                </div>
                <div className="workflow-card-footer">
                  <span>{hasApplied ? "Application sent" : "No applicant fee"}</span>
                  <button type="button" className="btn btn-primary" onClick={() => setSelectedJob(job)}>View job</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {selectedJob && (
        <div className="modal-backdrop job-details-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedJob(null); }}>
          <section className="request-dialog job-details-dialog card" role="dialog" aria-modal="true" aria-labelledby="job-details-title">
            <button type="button" className="dialog-close" onClick={() => setSelectedJob(null)} aria-label="Close job details">×</button>
            <p className="auth-kicker">JOB DETAILS</p>
            <h2 id="job-details-title">{selectedJob.title}</h2>
            <p className="muted">{selectedJob.company} · {selectedJob.location}</p>
            <div className="job-detail-facts">
              <span><BriefcaseBusiness size={15} /> Posted {formatJobPostedAt(selectedJob.createdAt)}</span>
              <span><MapPin size={15} /> {selectedJob.location}</span>
            </div>
            <section className="job-detail-section">
              <h3>Requirements and details</h3>
              <p>{selectedJob.description}</p>
            </section>
            <section className="job-detail-section">
              <h3>Skills</h3>
              {selectedJob.skills.length > 0 ? (
                <div className="job-skill-tags">{selectedJob.skills.map((skill) => <span className="job-skill-chip" key={skill}>{skill}</span>)}</div>
              ) : <p className="muted">No specific skills were listed.</p>}
            </section>
            <div className="job-details-actions">
              <button type="button" className="btn btn-light" onClick={() => setSelectedJob(null)}>Close</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={ownApplications.some((application) => application.jobId === selectedJob.id)}
                onClick={() => apply(selectedJob)}
              >
                {ownApplications.some((application) => application.jobId === selectedJob.id) ? "Already applied" : "Apply now"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: ServiceRequestStatus }) {
  const labels: Record<ServiceRequestStatus, string> = {
    submitted: "Awaiting response",
    cancelled: "Cancelled",
    accepted: "Accepted · visit pending",
    visited: "Visit complete · diagnosis needed",
    diagnosed: "Quote awaiting approval",
    quote_accepted: "Repair approved",
    awaiting_otp: "OTP verification pending",
    completed: "Work complete",
  };
  return <span className={`status-pill status-${status}`}>{labels[status]}</span>;
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return <div className="empty-state card"><span><ClipboardList size={22} /></span><h3>{title}</h3><p>{body}</p></div>;
}

