# PRAMAN — small targeted patch

No redesign, no auth, no backend, no portal integration. Everything that works now stays as it is.

## 1. Real tender document reading (highest priority)
- PDF: swap the rough text scrape for a small in-browser PDF reader (pdfjs-dist, loaded only when a PDF is uploaded). The same reader also makes PDFs work better on Analyze Product.
- TXT/CSV: keep reading the real text (UTF-8, so Hindi works).
- Images: keep using the image reader that already exists.
- If a file can't be read, stop swapping in the helmet sample. Show "Unable to extract text from this document." with **Retry** and **Use demo sample** buttons.
- Word (DOC/DOCX): show the same message instead of loading a sample without asking.
- The text that is read goes through the current sorting into the 7 groups and can be edited. The analyze button stays the same.

## 2. English / Hindi input
- Add a small "Input Language: English | Hindi" dropdown on Analyze Product and Tender Analysis. It starts on the officer's language.
- The chosen language goes to the current AI analyzer with this instruction: understand the text in that language, and give all requirements and results in English.
- Tender sorting will also pick up common Hindi words (बल्ब, वाट, सुरक्षा, परीक्षण, प्रमाणन, BIS), so Hindi text lands in sensible groups.

## 3. Wording cleanup
- Dashboard: "TATA" or company name becomes "PRAMAN Procurement Workspace", and "Company compliance health" becomes "Procurement compliance overview".
- Results page title changes from "Compliance Compass" / "Your Compliance Roadmap" to "PRAMAN — Procurement Standards Intelligence".
- Profile: the GeM/GePNIC card is renamed "Future Portal Integration" and labelled as a future idea only.

## 4. Checks
- Type check.
- A browser test uploading a TXT, a CSV and a text PDF containing "LED bulb / 9W / 6500K / B22 base / BIS certification required". The requirements shown must be those, not the helmet sample.
- Hindi sample text sorted into groups.
- The sample tender still works.
- Dashboard, Tracker, Saved Standards and History still open without errors.

## Technical details
- Files touched: `src/lib/compliance/document.ts` (pdfjs extraction with the worker set up through a Vite `?url` import), `src/routes/tender.tsx`, `src/routes/assessment.tsx`, and text-only edits in `dashboard.tsx`, `results.tsx`, `profile.tsx`.
- One new dependency: `pdfjs-dist`.
