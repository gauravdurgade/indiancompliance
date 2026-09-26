# Compliance Compass

Build a professional working MVP web application called

"Compliance Navigator".

This is a Smart India Hackathon prototype for an AI-powered

Indian Standards & Compliance Discovery platform.

IMPORTANT:

Keep this as a simple hackathon MVP. Do not over-engineer it.

TECH STACK:

- React

- Vite

- Tailwind CSS

- Modern reusable components

- Use a clean architecture that can later support Gemini API

CORE USER FLOW:

Home

→ New Assessment

→ Assessment Form

→ AI Analysis

→ Compliance Recommendations

→ Compliance Summary

--------------------------------------------------

1. HOME PAGE

--------------------------------------------------

Create a professional B2B SaaS-style landing page.

Title:

"Compliance Navigator"

Subtitle:

"Find the standards, testing and compliance requirements

applicable to your product."

Primary button:

"Start New Assessment"

Show 3 feature cards:

AI-Powered Analysis

Verified Sources

Explainable Recommendations

--------------------------------------------------

2. ASSESSMENT PAGE

--------------------------------------------------

Create a clean professional form.

Fields:

Business Type

Industry

Product / Service

Material

Quantity

Intended Use

State

City

Use these default demo values:

Business Type: Manufacturing

Industry: Food & Beverage

Product: PET Water Bottle

Material: PET

Quantity: 1000 units

Intended Use: Drinking Water

State: Maharashtra

City: Pune

Add:

"Find Requirements"

button.

--------------------------------------------------

3. ANALYSIS PAGE

--------------------------------------------------

After clicking Find Requirements, show an attractive

AI analysis/loading screen.

Display:

Analyzing your requirements...

✓ Product identified

✓ Material identified

✓ Industry identified

✓ Location considered

✓ Compliance information analyzed

Then navigate to Results.

--------------------------------------------------

4. RESULTS PAGE

--------------------------------------------------

Title:

"Compliance Results"

Show assessment summary:

PET Water Bottle

1000 units

Maharashtra, India

Create recommendation cards for:

Indian Standards

Testing & Safety

Certification

Approvals & Licences

Each card should contain:

- Requirement name

- Status

- Short description

- Why it matches

- Source authority

- View Source button

Use status badges:

Applicable

Potentially Applicable

Needs Verification

Create a section:

"Why these results?"

Show:

✓ Product category match

✓ Material match

✓ Intended-use match

✓ Industry match

✓ Location considered

✓ Source-backed recommendation

--------------------------------------------------

5. COMPLIANCE SUMMARY

--------------------------------------------------

Add a button:

"Generate Compliance Summary"

Create a final report-style page containing:

Product

Quantity

Industry

Location

Applicable Standards

Testing Requirements

Certification

Approvals

Recommended Next Steps

Sources

Add:

"Download Report"

Also display:

"AI-generated guidance. Verify critical requirements with

the relevant authority before making compliance decisions."

--------------------------------------------------

DESIGN

--------------------------------------------------

Make the interface look like a polished modern B2B SaaS

application suitable for a Smart India Hackathon demo.

Use:

- Navy / dark blue

- Blue accents

- Green for applicable results

- Amber for verification

- Light neutral backgrounds

- Clean cards

- Rounded corners

- Subtle shadows

- Professional typography

- Responsive layout

Do NOT make it look like a chatbot.

Do NOT create unnecessary pages.

Do NOT implement authentication, payments, admin panels,

complex databases, Neo4j, LangChain, web scraping or other

advanced infrastructure yet.

Every button in the main user journey should work.

For now, use realistic demo data for the results.

IMPORTANT:

The application must be easy to extend later with a Gemini API.

Keep the AI analysis logic isolated so we can replace the

demo logic with Gemini in the next step.

Build the complete frontend and working navigation now.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://indiancompliance.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2cb48886-aa94-4d0f-96e1-1392afb7303c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
