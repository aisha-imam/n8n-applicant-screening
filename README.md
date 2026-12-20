# AI Applicant Screening Pipeline

![n8n](https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white) ![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white) ![Google Sheets](https://img.shields.io/badge/Google_Sheets-34A853?style=flat-square&logo=googlesheets&logoColor=white) ![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat-square&logo=gmail&logoColor=white) [![tests](https://github.com/aisha-imam/n8n-applicant-screening/actions/workflows/tests.yml/badge.svg)](https://github.com/aisha-imam/n8n-applicant-screening/actions/workflows/tests.yml) ![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square) ![Status: portfolio demo](https://img.shields.io/badge/status-portfolio_demo-6E7781?style=flat-square)

**An n8n workflow that collects applications through a hosted form, reads each PDF CV, scores it against the role's criteria with Gemini, and sends the hiring manager only the candidates worth their time, each with written reasons.**

![Workflow diagram](screenshots/architecture.png)

## Architecture

```mermaid
flowchart LR
  A([n8n form + PDF CV]) --> B[Extract CV text]
  B --> C[Role criteria + prompt]
  C --> D[Gemini scores vs criteria]
  D --> E[Parse + validate]
  E --> F[(Google Sheets tracker)]
  F --> G[Ack email to candidate]
  F --> H{Shortlist or review?}
  H -->|yes| I[Email hiring manager]
```

## The problem

A small business posts one job and gets 80 applications. Someone spends a full day reading CVs, most of which miss basic requirements, and good candidates wait too long for a reply.

## What it does

1. **Hosted n8n form** collects name, email, role, years of experience, a PDF CV and an optional note.
2. **Extract From File** pulls the text out of the CV.
3. **Role Criteria** node holds the must-have and nice-to-have criteria for each role, editable in one place.
4. **Gemini** scores the CV from 0 to 100, lists which must-haves are met (with evidence from the CV) and which are missing, writes a two-sentence summary and suggests one interview question that probes the biggest gap.
5. **Validation step** catches unreadable AI output and scanned or image-only CVs (very little text) and routes them to *Needs human review* instead of dropping them.
6. Every application is **logged to Google Sheets** with score, reasons and recommendation.
7. Every candidate gets an **acknowledgement email**.
8. **Shortlisted** candidates and anything needing review trigger an **email to the hiring manager** with the full breakdown.

## Fairness by design

- The prompt tells the model to judge only job-relevant evidence and ignore name, gender, age, nationality, religion and photos.
- Shortlisting requires a score of at least 70 **and** no missing must-haves.
- The AI recommends; **it never rejects anyone automatically**. Every application stays in the sheet for a human decision.

## Tools

| Tool | Role |
| --- | --- |
| n8n Form Trigger | Hosted application form with file upload |
| n8n Extract From File | PDF text extraction |
| Google Gemini API | CV scoring against criteria |
| Google Sheets | Applicant tracker |
| Gmail | Candidate acknowledgement and manager alerts |

## Set it up yourself

1. Import `workflow/applicant-screening.json` into n8n.
2. Create a Google Sheet called `Applicant Tracker` with the headers in [`sample-data/applicant-tracker-headers.csv`](sample-data/applicant-tracker-headers.csv).
3. Create credentials: Header Auth for Gemini (`x-goog-api-key: <your key>`), Google Sheets and Gmail.
4. Paste your spreadsheet ID into **Log to Google Sheets** and set `hiringManagerEmail` in **Config**.
5. Edit roles and criteria in **Role Criteria**, and the matching dropdown options in **Application Form**.
6. Activate, open the form URL, and apply with a test CV.

No API keys or credentials are stored in this repo.

## Testing & monitoring

Every workflow's logic is covered by automated tests that run on each push ([GitHub Actions](../../actions)). They run the real Code-node JavaScript from the workflow file against realistic and broken inputs, with no n8n instance or API keys needed.

```bash
npm test
```

What the tests check:

- A strong CV is shortlisted with its score and evidence.
- An unreadable AI answer goes to a human, never auto-rejects.
- Every workflow file is structurally sound: all connections point to real steps, no step is left unconnected, every Code node compiles and no real credentials are committed.

**When something fails in production:** `workflow/error-alerts.json` is a shared error workflow. Set it as the *Error Workflow* in each workflow's settings and the owner gets an email within seconds naming the workflow, the failed step and the error, with a link to retry the run. Nothing fails silently.

## Repository structure

```
.gitignore
LICENSE
sample-data/applicant-tracker-headers.csv
screenshots/architecture.png
workflow/applicant-screening.json
```

## Security & privacy

- No API keys, tokens or passwords are stored here. All credentials live in n8n's encrypted credential store.
- Every placeholder to replace is marked `REPLACE` in the workflow JSON.
- AI output is validated in code before it is saved or sent. Failures go to a human instead of failing silently.
- All people, businesses and figures in samples and screenshots are fictional.

## Work with me

Need something like this for your business? I build custom n8n, Make and Zapier automations. Find me on **Upwork: Aisha I., AI Automation Specialist**.

## License

[MIT](LICENSE) © Aisha Imam
