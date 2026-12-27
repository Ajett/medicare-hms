# MediCare HMS — Unified Full-Stack Healthcare Platform

A merged, production-ready Hospital Management System combining the **Spring Boot 4 (Java 21)** REST API (`backend/`) and **React 19 + Vite + Tailwind CSS v4** frontend (`frontend/`), enhanced with **24/7 CareAssist AI Customer Support**, live clinic slot scheduling, patient-scoped billing & medical records, and an enterprise portal shell.

## Project Structure

```text
medicare-hms/
├── backend/              # Spring Boot 4.1.0, Java 21, Spring Security + JWT + OAuth2 + JPA
├── frontend/             # React 19, Vite 8, Tailwind CSS v4, Lucide Icons
├── scripts/dev.mjs       # Unified dev runner (Backend :8081 + Frontend :5173)
├── docker-compose.yml    # Full-stack MySQL + Backend + Nginx Frontend orchestration
└── package.json          # Unified monorepo scripts
```

## Quick Start (Local Mode — Zero External DB Setup)

The backend includes a `local` Spring profile backed by H2 (MySQL compatibility mode) and automatic sample data seeding (`DataSeeder`).

1. **Install frontend packages** (one-time):
   ```bash
   npm --prefix frontend install
   ```
2. **Run both Backend and Frontend from root**:
   ```bash
   npm run dev
   ```
3. Open **http://localhost:5173** in your browser.
   - Vite automatically proxies `/api/*` and `/oauth2/*` requests to `http://localhost:8081`.

### Seeded Demo Accounts (Local Profile)
- **Patient Portal**: `patient` / `Patient@123`
- **Admin Console**: `admin` / `Admin@123`

## Key Enhancements

- **Unified Full-Stack Workspace**: Single monorepo with Vite dev proxy, automatic JWT refresh-token recovery, and Docker Compose production setup.
- **24/7 CareAssist AI Chatbot (`/api/public/chat`)**:
  - Floating support drawer available across every public and portal page.
  - Grounded in live hospital & doctor database records (`DoctorService`, `HospitalService`, `DepartmentRepository`).
  - Symptom-to-speciality triage, interactive Doctor & Hospital cards, quick navigation actions, and personalized portal summaries when signed in.
  - Supports external OpenAI-compatible / Gemini API keys via `AI_PROVIDER=openai` and `AI_API_KEY=...`, with seamless built-in fallback when no key is set.
- **Industry-Level Portal & UI**:
  - Dedicated `PortalLayout` with collapsible sidebar, role-aware navigation, dark/light theme support, and toast notifications.
  - Live clinic slot picker (`GET /api/public/doctors/{id}/slots`), patient self-cancellation (`PATCH /api/appointments/{id}/cancel`), patient-scoped bills (`/api/bills/my`, `/api/bills/{id}/pay`) with printable receipts, patient-scoped medical records (`/api/medical-records/my`), and live dashboard analytics (`/api/dashboard/summary`).

## Verification Commands

- **Backend tests**: `npm test` (or `cd backend && mvn test`)
- **Frontend build**: `npm run build:frontend`
- **Frontend lint**: `npm run lint`
