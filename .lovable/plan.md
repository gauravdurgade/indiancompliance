# PRAMAN — upgrade to a procurement standards intelligence platform

The app is now renamed to PRAMAN everywhere (titles, header, sidebar, metadata, AI prompt). The rest of the request is large, so it is delivered in phases on top of the existing design, routes and AI engine — nothing existing is rebuilt or removed.

## Phase 1 — Officer account, workspace & navigation
- Procurement Officer profile replacing the company profile as the identity: name, organization/department, designation, email, contact, category, avatar, preferred language, procurement preferences. Kept in the existing local workspace store, with the current company profile preserved for existing saved data.
- Profile / Settings page.
- Language selector in the header and profile (English, Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese), stored as the officer's preference and passed to the analyzer so requirements can be entered in that language.
- Navigation updated: Home, Dashboard, My Products, Analyze Product, Tender Analysis, Standards, Saved Standards, Analysis History, Documents, Profile.

## Phase 2 — Products, history & dashboard analytics
- Product records extended with technical specification fields (material, dimensions, capacity, operating conditions, performance, safety, intended use, industry, free-text notes), procurement/tender info, created/updated dates and archive.
- Analysis History per product: every analysis stored as a dated version with the specs used, so officers can compare how recommendations changed. Re-analyze action on the product page.
- Dashboard overview cards (Total Products, Total Analyses, Pending Reviews, Saved Standards), recent activity feed, and light analytics (analyses this month, standards recommended, certifications identified, documents analyzed, top categories).

## Phase 3 — Standards intelligence
- Recommendation results extended with standard number, title, relevance score, why relevant, version, amendment, status (Current / Superseded) and source, produced by the existing Gemini analyzer with an extended schema plus a curated demo standards dataset as fallback.
- Related-standards view per primary standard: Allied, Normative References, Test Methods, Terminology, Safety, Installation, Related Product standards, shown as a connected relationship map rather than a flat list.
- Version & amendment badges, with a warning when a superseded version is detected.
- Certification & Compliance section (BIS, CRS, Hallmarking and others) with mandatory/recommended flag, authority, related standard and explanation — only where the analysis supports it.
- Saved Standards (bookmarking) and a searchable Standards explorer with filters (category, industry, certification, current/superseded, product type).

## Phase 4 — Tender specification analysis & documents
- Tender Analysis page: upload PDF / DOC / DOCX / TXT / CSV / image, extract requirements into groups (product, technical, performance, safety, testing, certification, other), let the officer edit them, then run the existing analysis to get recommended standards.
- Documents library listing uploaded files with the product/analysis they belong to.
- Notifications for analysis completed, version change, amendment detected, certification identified.
- "Ready for Procurement Portal Integration" (GeM / GePNIC) surface in settings, presented as an API-first concept, not a live integration.

## Technical notes
- Everything stays in the current TanStack Start app with the existing local workspace store; no framework or backend change.
- The server-only Gemini integration, API-key isolation, source-URL validation and document extraction are preserved; schemas are extended with optional fields so existing saved analyses keep loading.
- Demo data is clearly labelled as demo and kept in one dataset module so it can be swapped for real APIs later.
- Existing routes (`/assessment`, `/analysis`, `/results`, `/summary`, `/tracker`, `/saved`, `/company`) keep working; new pages are added alongside them.
- Current palette, typography, cards, spacing and animations are reused throughout.
