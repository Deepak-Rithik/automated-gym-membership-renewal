# automated-gym-membership-renewal
Automated Gym Membership &amp; Renewal System starter project
# Automated Gym Membership & Renewal System

A Google Forms + Google Sheets + Google Apps Script + n8n starter project based on the supplied 12-page project showcase PDF.

## What this repository contains

- Google Form registration workflow (email, name, WhatsApp number, membership plan, start date).
- Google Sheets member register with calculated payment and membership statuses.
- Owner dashboard formulas for membership totals and fee summaries.
- Google Apps Script to process form submissions, assign member IDs, calculate expiry dates, update the register, and refresh the dashboard.
- An n8n workflow blueprint for daily expiry checks and future WhatsApp/payment integrations.
- Sample CSV data using fictional member details.

## Architecture

```text
Member
  |
  v
Google Form (QR code can link to the form)
  |
  v
Google Form Responses
  |
  v
Google Apps Script (on form submit)
  |-- Assign Member ID
  |-- Calculate expiry date
  |-- Append to Members sheet
  |-- Calculate payment / membership status
  |-- Refresh Dashboard
  |
  v
Google Sheets: Members + Dashboard
  |
  v
n8n (daily schedule)
  |-- Read member records
  |-- Find memberships expiring in 3 days or fewer
  |-- Send approved WhatsApp template (after setup)
  |-- Create payment link (after gateway setup)
  |-- Record result in sheet
```

## Important implementation status

The PDF identifies the member sheet, formulas, and owner dashboard as built. WhatsApp reminders, push alerts, and Paytm renewal links are planned. The n8n workflow is a blueprint; accounts were not connected in the PDF.

This repository provides working local spreadsheet automation and an n8n integration scaffold. It does not claim that WhatsApp messages or payments are live. Those require provider accounts, credentials, approved templates, consent, and webhook verification.

## Business rules

- Monthly plan: ₹1,500.
- Yearly plan: ₹14,000.
- Payment status: **Paid** when amount paid is greater than or equal to the fee; otherwise **Pending**.
- Membership status:
  - **Expired** when expiry date is before today.
  - **Expiring Soon** when expiry date is today through the next 7 days.
  - **Active** otherwise.
- Dashboard tracks total, active, expiring soon, and expired members; fees collected and pending fees.
- The sample PDF uses a daily n8n schedule at 09:05 and describes reminders at 3 days or fewer.

## 1. Create the Google Form

Create a form named `Peak Fitness - Membership` (or use your gym's name) with these required fields:

1. Email (short answer; email validation)
2. Name (short answer)
3. WhatsApp No (short answer)
4. Membership Plan (dropdown: Monthly, Yearly)
5. Start Date (date)

Link the form to a Google spreadsheet. Rename the form response tab to `Form Responses 1` or update `CONFIG.RESPONSE_SHEET_NAME` in `google-apps-script/Code.gs`.

## 2. Prepare the spreadsheet

Create two tabs named:

- Members
- Dashboard

The Apps Script setup function creates headers and dashboard formulas. It can be run more than once safely.

## 3. Install Google Apps Script

1. Open the linked Google Sheet.
2. Select **Extensions > Apps Script**.
3. Replace the editor contents with `google-apps-script/Code.gs`.
4. Save the project.
5. Run `setupGymSystem` once and approve the requested spreadsheet permissions.
6. In Apps Script, open **Triggers** (clock icon) and add a trigger.
7. Choose function `handleFormSubmit`, event source **From spreadsheet**, event type **On form submit**.
8. Save the trigger and complete authorization.
9. Submit a test response through the Google Form.

The script expects the form question titles to match the five field names listed above. If titles differ, edit `FORM_FIELDS` near the top of `Code.gs`.

## 4. QR registration

Use the Google Form's **Send > Link** option to copy the public registration URL. Generate a QR code that points to that URL. Do not publish the spreadsheet or Apps Script editor link.

## 5. Configure n8n

1. Import `n8n/gym-renewal-workflow.json` into n8n.
2. Configure the Google Sheets credential and select your spreadsheet.
3. Review the workflow's node placeholders and connect the sheet read/update operations to your own spreadsheet.
4. For WhatsApp, use the official WhatsApp Business Platform / Cloud API, obtain member consent, and use an approved message template. Do not send messages to sample or unconsented numbers.
5. For payments, use a supported payment gateway and verify the gateway's signed server-side webhook before marking a renewal as paid. Never treat a screenshot as proof of payment.
6. Add error handling and test using your own number and test payment mode before enabling a live schedule.

The imported workflow is a blueprint, not a turnkey live integration.

## 6. Spreadsheet columns

| Column | Field | Meaning |
|---|---|---|
| A | ID | Generated ID, e.g. M001 |
| B | Name | Member name |
| C | Phone | WhatsApp number |
| D | Joined | Membership start date |
| E | Expiry | Calculated plan expiry date |
| F | Fee | Plan price |
| G | Paid | Amount received; starts at ₹0 |
| H | Payment Status | Paid / Pending |
| I | Days to Expiry | Expiry minus today |
| J | Membership Status | Active / Expiring Soon / Expired |
| K | Email | Registration email |

## 7. Owner dashboard formulas

- Total members: `=COUNTIF(Members!A2:A501,"<>")`
- Active members: `=COUNTIF(Members!J2:J501,"Active")`
- Expiring soon: `=COUNTIF(Members!J2:J501,"Expiring Soon")`
- Expired members: `=COUNTIF(Members!J2:J501,"Expired")`
- Fees collected: `=SUM(Members!G2:G501)`
- Pending fees: `=SUM(Members!F2:F501)-SUM(Members!G2:G501)`

## Privacy and security

- The CSV contains fictional demonstration data only.
- Do not commit real member names, phone numbers, emails, payment records, API keys, tokens, or service-account credentials.
- Keep credentials inside Google Apps Script Properties / n8n Credentials, not in source files.
- Restrict spreadsheet access to authorized gym staff.
- Collect and use WhatsApp contact details only with clear member consent.
- Use payment-provider webhooks and server-side verification; never store UPI PINs or OTPs.

## Repository layout

```text
automated-gym-membership-renewal/
├── README.md
├── .gitignore
├── docs/
│   ├── project-overview.md
│   └── google-form-fields.md
├── google-apps-script/
│   └── Code.gs
├── n8n/
│   └── gym-renewal-workflow.json
└── sample-data/
    └── members-demo.csv
```

## Current limitations

- Add actual WhatsApp Business API nodes and approved templates.
- Add payment gateway checkout and signed webhook verification.
- Add push notification provider.
- Add role-based access and audit logs if the solution moves beyond a controlled Google Workspace spreadsheet.
- Add automated tests for date edge cases and payment reconciliation.
