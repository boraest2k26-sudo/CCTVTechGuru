# CCTV Tech Guru

Professional MVP demo for an India-focused technical services and job marketplace.

## Run locally

```bash
npm install
npm run dev
```

In Windows PowerShell, if `npm` is blocked because script execution is disabled, use the Windows command shim:

```powershell
npm.cmd install
npm.cmd run dev
```

Open http://localhost:3000.

## Open on a phone (same Wi-Fi)

Run the network-accessible development server:

```powershell
npm.cmd run dev:network
```

Use the **Network** URL printed by Next.js on your phone, for example `http://192.168.1.7:3000`. If Windows Firewall prompts you, allow Node.js on private networks. The phone and computer must be on the same Wi-Fi; `localhost` on the phone points to the phone itself.

If the phone cannot connect, run `ipconfig` on the computer and use the IPv4 address for the Wi-Fi or Ethernet adapter connected to the same network, in the form `http://<IPv4-address>:3000`. Do not use `localhost` on the phone. Check that the phone is not on a guest Wi-Fi network with device isolation, and allow inbound Node.js traffic on private networks in Windows Firewall. If Windows Firewall does not prompt, run this in PowerShell as Administrator to allow only same-subnet devices on private networks:

```powershell
New-NetFirewallRule -DisplayName "CCTV Tech Guru Next.js dev server TCP 3000" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3000 -RemoteAddress LocalSubnet -Profile Private
```

This local development address will not work over mobile data or from a different network.

## Demo accounts

- Customer: `customer@cctvtechguru.demo`
- Professional: `technician@cctvtechguru.demo`
- Employer: `employer@cctvtechguru.demo`
- Employee: `employee@cctvtechguru.demo`

Select one of the four roles when creating an account. Returning demo accounts open with their saved role. The password field and the `123456` verification code are demonstration-only; no email is sent and no password is stored or authenticated.

## Features

- Public services, professional, jobs, about, contact and FAQ pages; employer-only plan
- Demo sign-up, verification-code screen and saved role selection; sessions stay active until explicit logout
- Customer service category tiles, city-based professional matching, two-hour visit windows, customer-only completion OTPs verified by professionals, compact request chats, and on-demand direct-download PDF service bills; 24-hour follow-up prompts are in-app only (SMS/email are demo previews only)
- Professional approval/diagnosis, quotes and browser-local chat
- Separate per-tab demo sign-in, with service updates synchronized between tabs
- Dashboard returns to the last selected section after refresh
- Employer job posts and applicant review with PDF resume preview; job seekers can inspect full job details before applying
- Employer-only annual plan display at ₹999 plus applicable tax
- Searchable professional and job listings
- Browser-local demo data and PDF resume storage; no server uploads, real messages or payments
- Supabase-ready PostgreSQL schema at `supabase/schema.sql`

## Production setup

Supabase configuration is optional for the demo. To connect Supabase in production, add:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

The included schema creates core marketplace tables. Enable Row Level Security and add role policies before production use.

## Commands

```bash
npm run dev
npm run build
npm run start
npm run lint
```
