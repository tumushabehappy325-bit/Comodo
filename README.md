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
AT_SENDER_ID=
AT_SMS_ENQUEUE=false
```

Use international phone format in the app, for example `+256700000000`.

### Africa's Talking Rules Used

- Create an Africa's Talking app and API key from the dashboard.
- Use `AT_USERNAME=sandbox` when testing in the sandbox.
- Use international phone format for every recipient, for example `+256700000000`.
- Use `AT_SENDER_ID` only when you have a registered sender ID for production.
- Keep `AT_API_KEY` in `.env.local`; never commit real credentials.
- Set `AT_SMS_ENQUEUE=true` only when you want queued SMS delivery behavior.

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
