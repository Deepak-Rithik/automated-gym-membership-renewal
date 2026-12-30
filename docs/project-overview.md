# Project Overview

## Problem

Manually tracking gym memberships can cause missed renewals and pending fees.

## Proposed solution

A QR-linked registration form feeds a Google Sheets member register. Google Apps Script assigns a member ID, calculates expiry and payment status, and updates an owner dashboard. n8n is planned to check expiry dates daily and coordinate reminders and renewal actions after integrations are configured.

## Functional modules

1. Registration: collect email, name, WhatsApp number, plan, and start date.
2. Member register: store member ID, name, phone, joined date, expiry, fee, paid amount, payment status, days to expiry, membership status, and email.
3. Status calculation: apply the rules documented in the project README.
4. Owner dashboard: show member counts, fee totals, and payment/membership summaries.
5. Renewal automation blueprint: schedule daily checks, identify members nearing expiry, notify through an approved WhatsApp template, optionally create a payment link, and record the outcome.

## Workflow status

| Component | Status represented by this starter |
|---|---|
| Google Form registration | Configure in Google Forms |
| Members sheet and calculations | Apps Script implementation included |
| Dashboard formulas | Apps Script implementation included |
| n8n daily workflow | Importable scaffold; configure credentials and mappings |
| WhatsApp messages | Planned integration; not active by default |
| Payment links | Planned integration; not active by default |
| Push alerts | Planned integration |

## Expiry date convention

The membership expiry date is calculated as the day before the same calendar date one month or twelve months later. For example, a monthly plan starting 01-Jan ends 31-Jan. JavaScript date arithmetic in Apps Script handles calendar-month edge cases.
