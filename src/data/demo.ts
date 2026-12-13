export type Professional = {
  id: number;
  name: string;
  business: string;
  city: string;
  area: string;
  pinCode: string;
  experience: number;
  rating: number;
  jobs: number;
  services: string[];
  price: number;
  diagnosisCount: number;
  previousWork: string[];
  verified: boolean;
  avatar: string;
  available: string;
};

export const professionals: Professional[] = [
  { id: 1, name: "Rahul Sharma", business: "Sharma CCTV Solutions", city: "Pune", area: "Kothrud", pinCode: "411038", experience: 8, rating: 4.9, jobs: 342, services: ["CCTV Installation", "DVR / NVR"], price: 499, diagnosisCount: 342, previousWork: ["4-camera home installation", "DVR upgrade and configuration"], verified: true, avatar: "RS", available: "Available today" },
  { id: 2, name: "Priya Nair", business: "SecureTech Networks", city: "Bengaluru", area: "Whitefield", pinCode: "560066", experience: 6, rating: 4.8, jobs: 218, services: ["Networking", "Wi-Fi Setup"], price: 399, diagnosisCount: 218, previousWork: ["Office Wi-Fi upgrade", "Network camera setup"], verified: true, avatar: "PN", available: "Available today" },
  { id: 3, name: "Mohammed Imran", business: "Imran Electrical Works", city: "Hyderabad", area: "Banjara Hills", pinCode: "500034", experience: 11, rating: 4.9, jobs: 487, services: ["Electrical Work", "Wiring"], price: 599, diagnosisCount: 487, previousWork: ["Commercial rewiring", "Electrical fault inspection"], verified: true, avatar: "MI", available: "Available tomorrow" },
  { id: 4, name: "Arjun Patel", business: "SafeView Systems", city: "Ahmedabad", area: "Navrangpura", pinCode: "380009", experience: 7, rating: 4.7, jobs: 196, services: ["IP Camera", "Access Control"], price: 549, diagnosisCount: 196, previousWork: ["IP camera deployment", "Access control installation"], verified: true, avatar: "AP", available: "Available today" },
  { id: 5, name: "Sneha Kulkarni", business: "BrightLine Electrical", city: "Mumbai", area: "Andheri", pinCode: "400053", experience: 5, rating: 4.8, jobs: 174, services: ["Lighting", "Fan Installation"], price: 449, diagnosisCount: 174, previousWork: ["LED lighting replacement", "Ceiling fan installation"], verified: true, avatar: "SK", available: "Available this week" },
  { id: 6, name: "Vikram Singh", business: "Singh Security Pro", city: "Delhi", area: "Dwarka", pinCode: "110075", experience: 9, rating: 4.6, jobs: 305, services: ["CCTV Repair", "Biometric Systems"], price: 649, diagnosisCount: 305, previousWork: ["CCTV system repair", "Biometric access setup"], verified: true, avatar: "VS", available: "Available today" },
  { id: 7, name: "Ananya Das", business: "TechFix Kolkata", city: "Kolkata", area: "Salt Lake", pinCode: "700091", experience: 4, rating: 4.7, jobs: 132, services: ["Computer Repair", "LAN Installation"], price: 379, diagnosisCount: 132, previousWork: ["Small office LAN setup", "Desktop diagnostics"], verified: false, avatar: "AD", available: "Available tomorrow" },
  { id: 8, name: "Karthik Reddy", business: "Reddy Surveillance", city: "Chennai", area: "T. Nagar", pinCode: "600017", experience: 10, rating: 4.9, jobs: 411, services: ["CCTV Installation", "DVR / NVR"], price: 699, diagnosisCount: 411, previousWork: ["Multi-site camera installation", "NVR replacement"], verified: true, avatar: "KR", available: "Available today" },
];

export const jobs = [
  { id: 1, title: "CCTV Installation Technician", company: "MetroSecure Systems", location: "Pune, Maharashtra", salary: "₹18,000 - ₹25,000", experience: "1-3 years", type: "Full-time", skills: ["CCTV", "Wiring", "IP Cameras"], posted: "Today", applicants: 18 },
  { id: 2, title: "Field Sales Executive", company: "Vision Guard India", location: "Ahmedabad, Gujarat", salary: "₹22,000 - ₹30,000", experience: "2-5 years", type: "Full-time", skills: ["Sales", "B2B", "Security"], posted: "1 day ago", applicants: 24 },
  { id: 3, title: "Network & CCTV Engineer", company: "TechShield Solutions", location: "Bengaluru, Karnataka", salary: "₹28,000 - ₹40,000", experience: "3-6 years", type: "Full-time", skills: ["Networking", "NVR", "LAN"], posted: "2 days ago", applicants: 31 },
  { id: 4, title: "Electrical Maintenance Supervisor", company: "BrightCity Services", location: "Mumbai, Maharashtra", salary: "₹32,000 - ₹45,000", experience: "5-8 years", type: "Full-time", skills: ["Electrical", "Team Lead"], posted: "3 days ago", applicants: 12 },
  { id: 5, title: "Computer Repair Technician", company: "FixDesk Labs", location: "Delhi NCR", salary: "₹16,000 - ₹22,000", experience: "0-2 years", type: "Full-time", skills: ["Hardware", "Windows"], posted: "4 days ago", applicants: 39 },
  { id: 6, title: "Biometric Systems Installer", company: "AccessOne Technologies", location: "Hyderabad, Telangana", salary: "₹20,000 - ₹28,000", experience: "1-4 years", type: "Contract", skills: ["Biometric", "Access Control"], posted: "5 days ago", applicants: 15 },
  { id: 7, title: "Service Coordinator", company: "SafeHome Pro", location: "Chennai, Tamil Nadu", salary: "₹25,000 - ₹35,000", experience: "2-5 years", type: "Full-time", skills: ["Customer Service", "Scheduling"], posted: "6 days ago", applicants: 27 },
  { id: 8, title: "Senior Security Systems Engineer", company: "IronEye India", location: "Kolkata, West Bengal", salary: "₹35,000 - ₹50,000", experience: "6-10 years", type: "Full-time", skills: ["CCTV", "Projects", "DVR"], posted: "1 week ago", applicants: 9 },
];

export const services = [
  ["CCTV Installation", "camera"], ["CCTV Repair", "wrench"], ["DVR / NVR Configuration", "settings"],
  ["IP Camera Installation", "camera"], ["Electrical Work", "zap"], ["Lighting Installation", "lightbulb"],
  ["Wiring & Maintenance", "cable"], ["Fan Installation", "fan"], ["Networking", "network"],
  ["Wi-Fi & Router Setup", "wifi"], ["LAN Installation", "lan"], ["Computer Repair", "monitor"],
  ["Biometric Systems", "fingerprint"], ["Access Control", "key"], ["Security Systems", "shield"], ["Other Services", "tool"],
];
