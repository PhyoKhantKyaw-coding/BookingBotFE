# BookingBot Frontend

Vue 3 + TypeScript admin application for the BookingBot platform.

## Setup

Requires Node.js 20+ and npm.

```powershell
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` for the API. In the Development preview, the Owner dashboard metrics, resources, booking list, availability check, create-booking form, and status selector call the in-memory demo API. Other management lists and the Super Admin overview use sample data; the inbox reply composer is local-only.

Use the workspace button in the sidebar to switch between Business Owner and Super Admin previews. All sample/demo edits reset when the page or API process is restarted.
