---
title: Invoice Studio
kind: Internal business tool
stack: Next.js, TypeScript, Firebase
description: A private invoicing tool for Real Is Rare, with local drafts, an A4 preview and invoice history.
---

I built Invoice Studio for [Real Is Rare Apparel](real-is-rare.md). It gives one authorised user a workspace for preparing invoices in rand, checking the A4 layout and downloading a PDF.

[Source and setup](https://github.com/MakomaneTau/invoice-generator){ .primary }

## When does a draft become an invoice?

The editor saves unfinished drafts in the browser. The operator can duplicate a draft, change line items or check the live preview without creating an official record.

When the operator selects **Download PDF**, the app validates the invoice and prepares the PDF in memory. The server archives the record in Firestore before the browser starts the download. If the download is interrupted, the operator can retrieve it from history.

## Access and corrections

Firebase Authentication limits the workspace to the configured operator. Reusing an invoice number triggers a conflict check, and replacing an existing record requires confirmation.
