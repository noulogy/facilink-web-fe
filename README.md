# FaciLink — Campus Facility & Schedule Manager (Frontend)

Web client for **FaciLink**, a centralized campus facility booking and academic schedule management platform built with React, TypeScript, and Vite.

- **Production App:** https://facilink-web-fe.vercel.app
- **Backend Repository:** [noulogy/facilink-web-be](https://github.com/noulogy/facilink-web-be)

## Features

- **Role-Based Authentication:** Secure JWT-based login flow supporting distinct `Admin` and `User` access levels.
- **Facility & Room Management:** Browse campus rooms and facilities with real-time availability status.
- **Academic Schedule Viewer:** Inspect class schedules organized by academic term, course, lecturer, class group, and room.
- **Facility Reservation Workflow:** Submit, track, and manage campus room and equipment borrowing requests.
- **Responsive Interface:** Built with Tailwind CSS for consistent usability across desktop and mobile viewports.

## Tech Stack

- **Core:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, PostCSS
- **HTTP Client:** Axios (with request/response interceptors for bearer token injection)
- **Hosting:** Vercel (with SPA rewrite rules configured via `vercel.json`)

## Project Structure

```text
facilink-web-fe/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Route-level page views
│   ├── services/         # Axios instance and API service modules
│   ├── store/            # Client state management
│   ├── types/            # TypeScript interfaces and API response types
│   ├── App.tsx           # Root application component and routing
│   ├── index.css         # Global styles and Tailwind directives
│   ├── main.tsx          # Application entry point
│   └── vite-env.d.ts     # Vite client environment type definitions
├── index.html            # HTML entry template
├── tailwind.config.js    # Tailwind CSS configuration
├── tsconfig.json         # TypeScript compiler configuration
├── vercel.json           # Vercel SPA routing rewrites
└── vite.config.ts        # Vite bundler configuration
```

## Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- A running instance of the [FaciLink Backend API](https://github.com/noulogy/facilink-web-be)

## Getting Started

1. **Clone the repository:**

   ```bash
   git clone [https://github.com/noulogy/facilink-web-fe.git](https://github.com/noulogy/facilink-web-fe.git)
   cd facilink-web-fe
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   Create a `.env` file in the root directory and point `VITE_API_URL` to your backend API base URL:

   ```env
   VITE_API_URL=http://localhost:3000/api/v1
   ```

4. **Start the development server:**

   ```bash
   npm run dev
   ```

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the local Vite development server with Hot Module Replacement (HMR). |
| `npm run build` | Compiles TypeScript and builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build locally for final verification. |

## Deployment

This repository is configured for continuous deployment on **Vercel**:

1. Import `noulogy/facilink-web-fe` into Vercel with the **Vite** framework preset.
2. Set the `VITE_API_URL` environment variable to your production backend URL (e.g., `https://facilink-web-be.vercel.app/api/v1`).
3. Deploy from the `main` branch. All client-side routes are handled via `vercel.json`.