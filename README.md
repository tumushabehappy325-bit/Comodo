# Comodo

Comodo is a hackathon-ready industrial safety training prototype built with Next.js, React Three Fiber, Tailwind CSS, and Africa's Talking SMS alerts.

The app lets a trainee move through simulated welding, lab, and assembly environments, score safe handling behavior, and notify an instructor when hazards or improvements are detected.

## Highlights

- Interactive 3D training scenes for industrial workflows
- Scenario switching between welding, lab experiment, and assembly line modules
- Real-time score and safety status feedback
- Africa's Talking SMS alert route for instructor notifications
- Clean Next.js 16 app structure with pnpm lockfile and reproducible package policy

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## SMS Setup

Create `.env.local` from `.env.local.example` and add your Africa's Talking sandbox credentials:

```bash
AT_API_KEY=your_sandbox_api_key
AT_USERNAME=sandbox
```

Use international phone format in the app, for example `+256700000000`.

## Build

```bash
pnpm build
pnpm start
```

## Tech Stack

- Next.js 16
- React 19
- React Three Fiber and Drei
- Tailwind CSS 4
- Africa's Talking SMS API
