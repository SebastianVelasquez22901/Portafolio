# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences in equal measure:
- Recruiters and hiring managers evaluating Sebastian for AI-engineering or full-stack roles, usually skimming for seconds before deciding whether to read further or reach out.
- Prospective freelance clients looking for someone to build websites, automations or AI agents.

Both arrive from a link (LinkedIn, CV, GitHub, referral), often on mobile, and need to know who he is, what he builds, and how to contact him.

## Product Purpose
Personal portfolio of Sebastian Velasquez (Guatemala). It exists to turn a visit into a conversation: an email, a form message, a LinkedIn connection, or a CV download. Success = the visitor understands his current specialty within the first screen and finds a contact path immediately.

## Positioning
Senior AI Developer at Steamops (Feb 2026 – present): designs, builds and deploys AI-powered applications and voice automation flows, integrating LLMs with function calling, real-time integrations with external systems (CRM, VoIP) and Twilio-based communication flows, on modular event-driven architectures with CI/CD. Backed by prior full-stack work (.NET, NestJS, Next.js, Vue, SQL Server) and data work (warehouses, SSAS OLAP cubes).

## Operating Context
- Bilingual: Spanish (default) and English, full content parity, chosen via ES/EN toggle.
- Deployed to GitHub Pages under `/Portafolio/` (Vite base path); deploy with `npm run deploy`.
- Contact form sends through EmailJS (service/template/public key in `src/components/Contact`).

## Capabilities and Constraints
- Single-page site, Vite + React 19 + TypeScript + styled-components; content lives in `src/data/constants.es.ts` and `constants.en.ts`.
- Public contact email: sebastianavb2291@gmail.com.
- CV is a PDF per language in `public/cv/` (`Bio.resume`), copied from the latest `resume_{en,es}.pdf`.

## Evidence on Hand
- Work history: Solurollos (Gegosmart), Marevi, Incomel, Steamops — descriptions in the constants files.
- Projects: Solar System (React + Three.js, live + GitHub) and Aransasú Aguilar website (live).
- Education: Universidad de San Carlos de Guatemala, Ingeniería en Ciencias y Sistemas, all coursework completed (pensum cerrado); Colegio Loyola; Udemy NestJS certificate.
- No metrics, testimonials or client quotes are available. Do not invent numbers, outcomes or endorsements; the Steamops role may only be described with what its description already says.

## Product Principles
- Lead with the current specialty (AI and voice agents with LLMs), then prove it with real roles and projects.
- Every claim must be traceable to real work; no inflated "mastered" lists.
- Contact must be one action away from anywhere on the page.
- Spanish and English stay in parity; Spanish copy uses correct accents.

## Accessibility & Inclusion
WCAG 2.1 AA: keyboard-operable everything, visible focus, AA contrast, labelled form fields, and `prefers-reduced-motion` honored for all animation and WebGL.
