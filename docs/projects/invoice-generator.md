# Real Is Rare Invoice Studio

An internal invoicing tool for [Real Is Rare Apparel](real-is-rare.md). It lets a single authorised operator prepare invoices in South African rand, preview them on an A4 layout, and download PDFs.

## The workflow

1. Create or reopen a draft, then enter customer details, line items and payment instructions.
2. Review the invoice in a live preview with calculated totals.
3. Finalise the invoice and download a PDF, or reopen a finalised record from history later.

## Engineering decisions

In-progress drafts are stored in the current browser. The Next.js application uses Firebase Authentication for sign-in and Firestore for finalised invoice history. The PDF download starts after the server archives the validated invoice, so the downloadable document has a corresponding history record.

[View source and setup](https://github.com/MakomaneTau/invoice-generator){ .md-button }
