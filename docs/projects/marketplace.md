---
title: Student Marketplace
kind: Full-stack web application
stack: TypeScript, Next.js, Express, PostgreSQL
description: A searchable campus marketplace for students who buy and sell through busy WhatsApp groups.
---

At university, I’d often have to scroll through a WhatsApp group to find something I’d seen for sale. I built Student Marketplace so I could search a catalogue, find the seller and arrange a purchase in one place.

[Web app source](https://github.com/MakomaneTau/marketplace-web){ .primary }
[API source](https://github.com/MakomaneTau/marketplace-api)
[Technical docs](https://makomanetau.github.io/marketplace-docs/)

## Two sides of the same order

A buyer can filter listings, save favourites, message a seller and choose delivery or campus pickup. A seller needs to manage inventory, images, pickup areas and order status. I split the work between a Next.js app for the screens and an Express API for the rules shared across them.

## How a request gets through

The web app sends requests to `/api/marketplace/*` on its own domain. A Next.js route handler reads the session from an HttpOnly cookie and forwards authenticated requests to Express. The API uses Supabase Auth for identity, PostgreSQL for records and Supabase Storage for product images.

That split gives me one place to enforce who can edit a listing. It also means the web app and API have to agree on the shape of a request. I keep that contract in [OpenAPI](https://github.com/MakomaneTau/marketplace-api/blob/main/docs/openapi.yaml).

## What I test

I test search and checkout logic separately from the React components. Integration tests exercise the seller interface through the real session client with HTTP responses mocked. Testing against live Supabase is a separate step.

[Web test suites](https://github.com/MakomaneTau/marketplace-web/tree/main/tests) · [Integration walkthrough](https://github.com/MakomaneTau/marketplace-web/blob/main/docs/API_INTEGRATION.md)
