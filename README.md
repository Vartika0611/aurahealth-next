# AuraHealth — Healthcare Booking Platform

A full-stack Next.js application for scheduling medical consultations with board-certified specialists, featuring user authentication, meeting logs, and an admin management dashboard.

## Overview & Architecture

- **Landing & Marketing**: Full feature presentation including specialists, patient testimonials, interactive stats, and instant appointment booking CTAs.
- **Authentication & Security**: Enterprise domain-restricted sign-up (`@aurahealth.com`), JWT session cookies (`httpOnly`, `sameSite=lax`), and bcrypt password hashing.
- **Route Protection**: Server-side middleware checks JWT tokens on `/booking`, `/dashboard`, and `/admin`. Unauthenticated users are redirected cleanly to the login flow.
- **User Dashboard**: Real-time overview of upcoming and past medical consultations.
- **Admin Panel**: Role-protected management dashboard (`/admin`) for viewing platform metrics, system users, doctor availability, and scheduled appointments.
- **Calendar Integration**: Embedded Calendly scheduling widget with fallback error handling and automated postMessage event synchronization to persist appointments.
- **Session Management**: 20-minute inactivity auto-logout with a 2-minute warning notification toast.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Vanilla CSS & Tailwind CSS
- **Authentication**: `jose` (JWT), `bcryptjs` (Password Hashing)
- **State & Storage**: Lowdb / JSON file store (`data/db.json`)

## Project Structure

```
app/
  page.js                  Landing page
  booking/page.js          Protected booking page
  dashboard/page.js        User dashboard
  admin/page.js            Admin dashboard
  api/
    auth/                  Signup, login, logout, me routes
    meetings/              User appointment routes
    admin/                 Admin metrics and doctor management routes
components/
  Header.js                Navigation header with auth states
  LandingClient.js         Landing page components and animations
  AuthModal.js             Combined Sign Up / Log In modal
  BookingClient.js         Calendly integration & event listener
  UserDashboard.js         User appointment history UI
  AdminDashboard.js        Admin panel UI
  InactivityWarning.js     Inactivity countdown toast
lib/
  auth.js                  Password hashing & domain validation
  session.js               JWT token verification (Edge-compatible)
  db.js                    Data access layer
middleware.js              Server-side route protection
data/db.json               Persistent data store
```

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env.local`:
   ```bash
   SESSION_SECRET=your-secret-key-here
   NEXT_PUBLIC_ALLOWED_DOMAIN=aurahealth.com
   NEXT_PUBLIC_CALENDLY_URL=https://calendly.com/aurahealth-demo/consultation
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@aurahealth.com` | `AuraAdmin@2026` |
| **User** | `newuser@aurahealth.com` | `AuraUser@2026` |

*Note: Any new sign-ups using `@aurahealth.com` will be created with standard `user` role privileges.*

## Written Questions

**1. How do you stop someone from reaching the booking page by typing the URL directly while logged out?**
We protect `/booking` using Next.js middleware, which checks the user's session cookie before allowing the request through. If the session is missing or invalid, the user is redirected to the login flow. The booking page also checks the session server-side as an additional layer of protection.

**2. If someone abandons the signup/login modal halfway, what happens when they come back later?**
We don't save incomplete form data. The fields are kept only in temporary React state, so closing the modal clears the entered information and any errors. When the user comes back, they see a fresh login/signup form.

**3. What was tricky about wiring a third-party calendar widget into an authenticated flow?**
The main challenge was making sure the Calendly widget actually loaded inside the authenticated booking page and handling cases where the external script failed. We added a fallback instead of leaving a blank calendar. We also listen for Calendly's booking event and save the appointment through our API so it can appear in the user's dashboard.
