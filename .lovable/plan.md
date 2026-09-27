# PRAMAN — SIH 26108 prototype upgrade (credit-efficient)

The app is already renamed to PRAMAN. This plan extends the existing prototype — same routes, components, local workspace, AI analyzer, results pages, tracker and design system. No login, no accounts, no new backend, no real portal integration.

## Demo flow the prototype will support

```text
Officer profile -> Analyze Product  OR  Tender Analysis
  -> requirements extracted -> officer reviews/edits
  -> AI analysis -> primary Indian Standards
  -> relationship map (normative, allied, test, terminology, safety, installation, related product)
  -> version / amendment status -> certifications
  -> "why recommended" explanation -> save standards
  -> procurement roadmap -> Compliance Tracker
```

## Build order (highest demo value first)

### 1. Standards intelligence in results (core SIH feature)
- Each primary standard shows IS number, title, relevance score, plain-language "why PRAMAN recommends it", which requirements triggered it, current version, amendments, Current/Superseded status, source and official BIS link.
- "Standards Relationship" section: primary standard in the centre with connected cards for Normative References, Allied, Test Methods, Terminology, Safety, Installation, Related Product standards (connector lines, not a flat list).
- Version panel: current vs previous version, amendment numbers, warning banner when a superseded standard is detected.
- Certification section (BIS Product Certification, CRS, Hallmarking, others) with Mandatory/Recommended, authority, related standard and reason — only when relevant to the product.
- Anything not verified live is labelled "Demo / prototype data" with the official BIS link.

### 2. Tender Analysis (new page)
- Upload PDF / DOC / DOCX / TXT / CSV / image, or pick a sample tender.
- Real extraction for TXT/CSV/PDF/image via the existing document and image readers; DOC/DOCX and fallbacks use a clearly labelled demo extraction from sample tenders.
- Extracted requirements grouped into Product, Technical, Performance, Safety, Testing, Certification, Other — editable (add/edit/remove).
- "Analyze Tender Requirements" sends them into the same analyzer and results page.

### 3. Analyze Product form upgrade
- Adds structured fields: product category, dimensions, capacity, operating conditions, performance requirements, safety requirements, free-text technical specification, plus natural-language input in the chosen language. Existing fields and upload options stay.

### 4. Procurement Officer profile (local only)
- Replaces the company identity in the sidebar/UI with an officer profile stored in the existing local workspace: name, organization, department, designation, official email, contact, location, preferred language, procurement categories, avatar (initials or uploaded image).
- Pre-filled with clearly marked demo officer data; editable in Profile / Settings.
- Language selector (12 Indian languages) in header and profile; the preference is passed to the analyzer so input can be in that language and the interpreted requirement is shown back in English.
- "Ready for Procurement Portal Integration (GeM / GePNIC) — future API concept" card in Settings, display only.

### 5. Saved Standards and Analysis History
- Bookmark any recommended standard; Saved Standards page with search and filters (category, product, status, certification, industry).
- Analysis History: every analysis kept locally per product, open past results, compare two versions (added / removed / changed standards), re-analyze.

### 6. Dashboard and Tracker
- "Procurement Intelligence Overview": products analyzed, tenders analyzed, standards recommended, normative/allied identified, certifications identified, pending actions, saved standards, recent analyses.
- Tracker keeps current behaviour, renamed to procurement terms, and each item gains owner, due date, priority, verification and notes, with search and filters. Statuses: Pending, In Progress, Completed, Needs Verification.

### 7. Navigation and visual touch-ups
- Sidebar: Dashboard, My Products, Analyze Product, Tender Analysis, Saved Standards, Analysis History, Compliance Tracker, Profile.
- Colour balance nudged to navy structure, saffron actions, white surfaces, India green status, subtle tricolour accents only. No layout redesign.

## Not building
Authentication, accounts, roles, real GeM/GePNIC, notification infrastructure, multi-tenant, billing, real-time collaboration, backend migration.

## Technical notes
- AI analyzer schema extended with optional fields (standard number, version, amendments, status, relevance, triggers, related-standard groups, certifications); old saved results still load.
- One demo dataset module holds sample standards, relationships, versions, certifications, tenders and products (PET bottle, electrical appliance, safety helmet, cement/steel), used to enrich or back up AI output and clearly labelled.
- All data stays in the existing local storage workspace; server-only AI key handling and source-URL validation are unchanged.
