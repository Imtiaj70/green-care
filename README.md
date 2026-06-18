# 🏥 GreenCare Hospital Portal

A modern, secure, and fully responsive Full-Stack Healthcare SaaS application built with **React, TypeScript, Tailwind CSS, and Express**. This portal provides an elegant and comprehensive patient-clinician intersection designed for modern healthcare scheduling, medical reports archiving, and roster administration.

---

## ✨ Features

- **📱 Mobile-First Responsive Design**: Optimized across 320px to 1440px+ screens (including phones, tablets, laptops, and ultra-wide desktops) without horizontal overflow or visual clutter.
- **🧭 Dynamic Navigation System**: Fully responsive navbar with a custom animated hamburger drawer for mobile screens that automatically collapses on option transition.
- **🔐 Dynamic RBAC (Role-Based Access Control)**: Secure portal spaces customized for **Patients** and **Administrators** with route guards.
- **📅 Patient Scheduling Suite**: Seamless search, filtration, and slot booking across multiple clinical departments and verifying specialist doctors.
- **📁 Secure Diagnostics Vault**: Drag-and-drop diagnostic file uploading supporting both native device selection and drag events, readable and persistent within backend metrics.
- **🛠️ Admin Control Board**: Command center containing collateral metrics overview, staff rostering controls, session approvals/cancellations, and system auditing tools.
- **🚀 Netlify Hybrid Compatibility**: Ready-to-go build system configurations to host the frontend assets on Netlify with robust client-side rewrite overrides.

---

## 📂 Project Architecture

```
├── .env.example             # Documented template for required env parameters
├── .gitignore               # Ignored build artefacts, secrets, and node packages
├── netlify.toml             # Custom build & routing rewrite directives for Netlify
├── package.json             # Full project scripts and dependencies manifest
├── server.ts                # Express backend with auth, session scheduling, and diagnostic mock DB
├── tsconfig.json            # Strict TypeScript compiler options
├── vite.config.ts           # Vite Bundler configurations and dev server plugins
├── public/
│   └── _redirects           # Direct-path routing rewrite instructions for Netlify edge services
├── src/
│   ├── main.tsx             # React UI mounting point
│   ├── App.tsx              # Portal root routing, screen layout coordinators, and navigation state
│   ├── types.ts             # Shared structured TypeScript types, models, and interfaces
│   ├── index.css            # Primary stylesheet loaded with Tailwind directive pairings
│   ├── components/
│   │   ├── Navbar.tsx       # Fully responsive, collapse-friendly drawer navbar
│   │   ├── Home.tsx         # Responsive Hero screen, stats, specialist catalog
│   │   ├── Auth.tsx         # Clinical registration and portal login validation screen
│   │   ├── Dashboard.tsx    # Secure Patient Portal, appointment tracker, medical records uploader
│   │   └── Admin.tsx        # Command board (Schedule logs, Doctors configuration modal, Diagnostic Vault)
│   ├── data/
│   │   └── staticData.ts    # Preset clinical departments and default verified roster
│   └── lib/
│       └── api.ts           # Central HTTP abstract client with token validation
```

---

## 🛠️ Tech Stack & Dependencies

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide React (vector iconography)
- **Backend**: Node.js, Express (custom HTTP API routing)
- **Security**: JWT-based session state parsing (bearer tokens cached client-side)
- **Build System**: Vite, Esbuild (Bundler)

---

## 🚀 Local Installation & Set Up

### 1. Prerequisite Checklist
Ensure you have **Node.js** (v18 or higher) and **npm** installed on your workstation.

### 2. Standard Setup
Clone or unpack the files into a working workspace, then install all dependencies:
```bash
npm install
```

### 3. Environment Context
Duplicate the `.env.example` file and rename it to `.env`:
```bash
cp .env.example .env
```
Ensure you customize the variable configurations according to your network environment if running multi-tenant or split deployments.

### 4. Running the Development Server
To launch the full-stack system locally:
```bash
npm run dev
```
- This launches the unified Express app on **http://localhost:3000** (where Vite is mounted dynamically as a middleware layer).
- Any network operations will route directly to the server side logic natively.

---

## 🔒 Session Security & Administration Audit

### 📁 Initial Administrator Profile
The system is seeded with a secure initial root control profile right out of the box. Below is the technical disclosure regarding current sandbox designs:

1. **Where created**: The initial admin entity is declared inline inside the server-side mock database array in `/server.ts` (the memory seed collection of user accounts).
2. **Exact credentials**: 
   - **Email**: `admin@greencare.org`
   - **Password**: `admin`
3. **Escalation vectors**: A standard user *cannot* escalate their role autonomously to Administration status. The API requires a strict existing admin authorization bearer token check at the `/api/admin/promote` endpoint.
4. **Required Session for Creation**: Creation of any supplementary admin profile requires calling either `/api/admin/promote` or `/api/admin/create-admin`. Both endpoints are strictly guarded behind `authenticateToken` middleware, certifying that **an active, authorized administrator session is required** to execute these tasks.
5. **Sandbox Security Advisory**:
   - For simple training/developer sandbox environments, literal credentials and stored cleartext data states are established.
   - For real-world production deployments, ensure client credentials are securely cryptographically hashed using **bcrypt** (or Argon2) and mapped onto external cloud-hosted persistent stores (such as Firestore or Cloud SQL).

---

## 🌐 Netlify Deployment Guide

This workspace is fully prepared for one-click static distribution via **Netlify** while keeping the option of connecting an external backend API (such as Render, Railway, or Google Cloud Run).

### ⚙️ Build Configurations Under the Hood
To avoid Netlify's build failures due to server-side Node engines (Express isn't a static page asset!), the following dedicated handlers have been implemented:
* **`netlify.toml`**: Defines the frontend build command (`npx vite build`) and maps the static outputs to the `dist` bundle.
* **`public/_redirects`**: Maps all incoming client routes over to `index.html` (e.g. `/* /index.html 200`) so the React Single Page App's virtual routes resolve smoothly without causing **404 Page Not Found** errors on refresh.

### 🚀 Step-by-Step Deployment Instructions

1. **Commit your workspace**: Push your structural changes to your verified version control host (GitHub, GitLab, or Bitbucket).
2. **Connect to Netlify**:
   - Access your [Netlify Dashboard](https://app.netlify.com/) and click **Add new site** -> **Import from an existing project**.
   - Authenticate with your VCS and select the repository.
3. **Verify Settings (Auto-detected)**:
   - **Build Command**: `npx vite build`
   - **Publish directory**: `dist`
4. **Configure Your API Backend URL**:
   - Under Netlify's **Site configuration** -> **Environment variables**, define:
     - `VITE_API_URL` -> Set this to your external live backend service endpoint (e.g. `https://your-custom-backend.onrender.com`).
5. **Deploy**: Trigger the pipeline. Once the deployment finishes, the web UI will be fully online, responsive, and completely tolerant of manual refreshing!

---

## 🩺 System Verification

To verify that modifications remain fully error-free, run the linter and compiler suite:
```bash
npm run lint
npm run build
```
These steps ensure compile-time strict type correctness across your clinical layouts.
