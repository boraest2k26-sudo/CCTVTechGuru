import type { Professional } from "@/data/demo";

export type UserRole = "customer" | "professional" | "employer" | "employee";

export type DemoAccount = {
  email: string;
  name: string;
  role: UserRole | null;
  verified: boolean;
};

export type ServiceRequestStatus =
  | "submitted"
  | "cancelled"
  | "accepted"
  | "visited"
  | "diagnosed"
  | "quote_accepted"
  | "awaiting_otp"
  | "completed";

export type ServiceRequest = {
  id: string;
  customerEmail: string;
  customerName: string;
  phone: string;
  category: string;
  description: string;
  city: string;
  pinCode: string;
  address?: string;
  scheduledFor?: string;
  scheduledUntil?: string;
  professionalBusiness?: string;
  completionOtp?: string;
  completedAt?: string;
  followUpChoice?: "keep_live" | "find_another";
  professionalId: number;
  professionalEmail?: string | null;
  professionalName: string;
  visitFee: number;
  repairFee: number | null;
  diagnosis: string;
  status: ServiceRequestStatus;
  createdAt: string;
};

export type DemoProfessionalProfile = Professional & {
  email: string;
};

export type DemoJob = {
  id: string;
  employerEmail: string;
  company: string;
  title: string;
  description: string;
  location: string;
  skills: string[];
  createdAt: string;
};

export type DemoApplication = {
  id: string;
  jobId: string;
  candidateEmail: string;
  candidateName: string;
  phone: string;
  city: string;
  experience: string;
  skills: string[];
  resumeName: string;
  resumeId?: string;
  createdAt: string;
};

export type DemoMessage = {
  id: string;
  requestId: string;
  senderEmail: string;
  senderName: string;
  body: string;
  recipientEmail?: string;
  createdAt: string;
};

const ACCOUNT_KEY = "ctg_accounts";
const REQUEST_KEY = "ctg_service_requests";
const JOB_KEY = "ctg_jobs";
const APPLICATION_KEY = "ctg_applications";
const MESSAGE_KEY = "ctg_messages";
const PROFESSIONAL_PROFILE_KEY = "ctg_professional_profiles";
const RESUME_DATABASE_NAME = "ctg_demo_resumes";
const RESUME_STORE_NAME = "resumes";
const MAX_RESUME_SIZE = 10 * 1024 * 1024;

type StoredDemoResume = {
  id: string;
  file: Blob;
  fileName: string;
  uploadedAt: string;
};

const starterAccounts: DemoAccount[] = [
  { email: "customer@cctvtechguru.demo", name: "Arun Kumar", role: "customer", verified: true },
  { email: "technician@cctvtechguru.demo", name: "Rahul Sharma", role: "professional", verified: true },
  { email: "employer@cctvtechguru.demo", name: "MetroSecure Systems", role: "employer", verified: true },
  { email: "employee@cctvtechguru.demo", name: "Aarav Mehta", role: "employee", verified: true },
];

function readList<T>(key: string, initial: T[] = []): T[] {
  const saved = localStorage.getItem(key);
  return saved ? (JSON.parse(saved) as T[]) : initial;
}

function writeList<T>(key: string, entries: T[]) {
  localStorage.setItem(key, JSON.stringify(entries));
}

export function getAccounts(): DemoAccount[] {
  return readList(ACCOUNT_KEY, starterAccounts);
}

export function saveAccounts(accounts: DemoAccount[]) {
  writeList(ACCOUNT_KEY, accounts);
}

export function setSignedInAccount(account: DemoAccount) {
  sessionStorage.setItem("ctg_email", account.email);
  sessionStorage.setItem("ctg_name", account.name);
  if (account.role) sessionStorage.setItem("ctg_role", account.role);
  sessionStorage.setItem("ctg_demo", "true");
  clearLegacySession();
}

export function getSignedInAccount(): DemoAccount | null {
  const email = sessionStorage.getItem("ctg_email");
  if (!email) return null;
  return getAccounts().find((account) => account.email === email) ?? null;
}

export function setAccountRole(email: string, role: UserRole) {
  const accounts = getAccounts();
  const accountIndex = accounts.findIndex((account) => account.email === email);
  if (accountIndex < 0) throw new Error("The demo account could not be found.");
  accounts[accountIndex] = { ...accounts[accountIndex], role };
  saveAccounts(accounts);
  setSignedInAccount(accounts[accountIndex]);
}

export function signOutDemoAccount() {
  sessionStorage.removeItem("ctg_email");
  sessionStorage.removeItem("ctg_name");
  sessionStorage.removeItem("ctg_role");
  sessionStorage.removeItem("ctg_demo");
  clearLegacySession();
}

function clearLegacySession() {
  localStorage.removeItem("ctg_email");
  localStorage.removeItem("ctg_name");
  localStorage.removeItem("ctg_role");
  localStorage.removeItem("ctg_demo");
}

export function getServiceRequests(): ServiceRequest[] {
  return readList(REQUEST_KEY);
}

export function saveServiceRequests(requests: ServiceRequest[]) {
  writeList(REQUEST_KEY, requests);
}

export function getDemoProfessionalProfiles(): DemoProfessionalProfile[] {
  return readList(PROFESSIONAL_PROFILE_KEY);
}

export function saveDemoProfessionalProfiles(profiles: DemoProfessionalProfile[]) {
  writeList(PROFESSIONAL_PROFILE_KEY, profiles);
}

export function getDemoJobs(): DemoJob[] {
  return readList(JOB_KEY);
}

export function saveDemoJobs(jobs: DemoJob[]) {
  writeList(JOB_KEY, jobs);
}

export function getDemoApplications(): DemoApplication[] {
  return readList(APPLICATION_KEY);
}

export function saveDemoApplications(applications: DemoApplication[]) {
  writeList(APPLICATION_KEY, applications);
}

export async function saveDemoResume(file: File): Promise<string> {
  const allowedTypes = ["application/pdf", "application/octet-stream", "application/x-pdf"];
  if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && !allowedTypes.includes(file.type))) {
    throw new Error("Please choose a PDF resume.");
  }
  if (file.size === 0) {
    throw new Error("The selected PDF is empty.");
  }
  if (file.size > MAX_RESUME_SIZE) {
    throw new Error("The PDF must be smaller than 10 MB.");
  }
  if ((await file.slice(0, 5).text()) !== "%PDF-") {
    throw new Error("The selected file is not a valid PDF.");
  }

  const database = await openResumeDatabase();
  const id = createDemoId();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE_NAME, "readwrite");
    const resume: StoredDemoResume = {
      id,
      file,
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
    };
    transaction.objectStore(RESUME_STORE_NAME).put(resume);
    transaction.oncomplete = () => {
      database.close();
      resolve(id);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("The resume could not be saved in this browser."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("The resume could not be saved in this browser."));
    };
  });
}

export async function getDemoResume(id: string): Promise<Blob | null> {
  const database = await openResumeDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE_NAME, "readonly");
    const request = transaction.objectStore(RESUME_STORE_NAME).get(id) as IDBRequest<StoredDemoResume | undefined>;
    request.onsuccess = () => resolve(request.result?.file ?? null);
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("The resume could not be opened from this browser."));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("The resume could not be opened from this browser."));
    };
  });
}

function openResumeDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Resume storage is unavailable in this browser."));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(RESUME_DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(RESUME_STORE_NAME)) {
        database.createObjectStore(RESUME_STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Resume storage could not be opened."));
  });
}

export function getDemoMessages(): DemoMessage[] {
  return readList(MESSAGE_KEY);
}

export function saveDemoMessages(messages: DemoMessage[]) {
  writeList(MESSAGE_KEY, messages);
}

export function createDemoId() {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  if (typeof cryptoApi.getRandomValues !== "function") {
    throw new Error("This browser cannot securely generate demo IDs.");
  }

  const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
