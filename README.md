# Freelango

Freelango is a lightweight Next.js marketplace prototype for freelancers and clients. It includes profile models, simple search/embedding support using HuggingFace, image uploads via Cloudinary, JWT-based auth, and MongoDB-backed persistence.

## Key features
- Freelancer profiles and gigs (`src/models/`)
- API routes for auth, search, upload, and freelancers (`src/app/api/`)
- Embeddings via HuggingFace for semantic search (`src/lib/huggingface.ts`)
- Cloudinary integration for file uploads (`src/lib/cloudinary.ts`)
- JWT auth helpers using `jose` and cookie-based sessions (`src/lib/jwt.ts`)
- MongoDB client + Mongoose models (`src/lib/mongodb.ts`, `src/mongoose.ts`, `src/models/`)

## Tech stack
- Next.js 14 (App Router)
- React 18
- Tailwind CSS
- MongoDB / Mongoose
- Cloudinary (uploads)
- HuggingFace Inference API (embeddings)
- `jose` for Edge-compatible JWTs

## Project structure (high level)
- `app/` — Next app routes, pages and API route handlers
- `components/` — UI components (`Navbar.tsx`, `Footer.tsx`, `FreelancerCard.tsx`, ...)
- `lib/` — helpers and integrations (`cloudinary.ts`, `huggingface.ts`, `mongodb.ts`, `jwt.ts`)
- `models/` — Mongoose schemas (`Freelancer.ts`, `Gig.ts`, `Proposal.ts`, `User.ts`)
- `scripts/seed.js` — seed helper (run with `npm run seed`)

## Requirements
- Node.js 18+ (recommended)
- A MongoDB connection (Atlas recommended)
- A Cloudinary account for uploads
- A HuggingFace API key for embeddings

## Environment variables
Create a `.env.local` file in the project root and add at minimum:

- `MONGODB_URI` — MongoDB connection string
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `HUGGINGFACE_API_KEY`
- `NEXTAUTH_SECRET` (or `NEXTAUTH_SECRET` will be used by `src/lib/jwt.ts`)

The repository warns when optional vars are missing; some runtime features will fail without them (uploads, embeddings, DB access).

## Install and run
Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Available scripts (from `package.json`):

- `dev` — Start Next.js in development
- `build` — Build for production
- `start` — Start the production server
- `lint` — Run ESLint
- `seed` — Seed demo data (`node --env-file=.env.local scripts/seed.js`)

## Seed data
If you want example data, set `MONGODB_URI` in `.env.local` and run:

```bash
npm run seed
```

## Deploy
This is a standard Next.js app — Vercel is the recommended host but any Node-hosting or container-based platform works. Ensure environment variables are configured in your provider.

## Contributing
PRs and issues are welcome. Please open an issue for feature requests or bugs, and send a focused PR for code changes.

## License
MIT

---

If you'd like, I can also initialize the git repo locally, create a public GitHub repository named `Freelango`, and push the initial commit. Reply `yes` to proceed and I'll run the commands (the `gh` CLI may prompt for authentication if needed).
