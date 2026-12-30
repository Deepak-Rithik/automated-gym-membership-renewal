# Google Form field mapping

Create these exact question titles so the Apps Script can read `e.namedValues`:

| Form question title | Type | Required |
|---|---|---|
| Email | Short answer with email validation | Yes |
| Name | Short answer | Yes |
| WhatsApp No | Short answer | Yes |
| Membership Plan | Dropdown: Monthly, Yearly | Yes |
| Start Date | Date | Yes |

If you rename a question, update the matching value in `FORM_FIELDS` in `google-apps-script/Code.gs`.

The QR code should point to the public Google Form URL only. Do not point it to the response spreadsheet.
