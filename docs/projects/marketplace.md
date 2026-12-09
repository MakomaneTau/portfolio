# Student Marketplace

Campus WhatsApp listings get buried in group chats. I built a dedicated marketplace where students can search for products and services and sellers can manage their listings.

[Engineering documentation](https://makomanetau.github.io/marketplace-docs/){ .md-button .md-button--primary }
[Web source](https://github.com/MakomaneTau/marketplace-web){ .md-button }
[API source](https://github.com/MakomaneTau/marketplace-api){ .md-button }

## What the application supports

- Buyers can browse, search, filter and sort the catalogue, save favourites, and use ordering and messaging flows.
- Sellers can manage shops, listings and product images.
- The API also supports seller verification and admin moderation.

## Architecture

The browser calls a same-origin Next.js route handler. Next.js retrieves the session from an HttpOnly cookie and forwards authenticated requests to the versioned Express API. The API handles application logic and uses Supabase for identity, PostgreSQL data and image storage.

```mermaid
flowchart TB
  U["Buyer or seller"] --> W["Next.js web app"]
  W --> G["Same-origin route handler"]
  G -->|"Forwards authenticated requests"| A["Express API"]
  A --> I["Supabase Auth"]
  A --> D["PostgreSQL"]
  A --> S["Supabase Storage"]
```

## How to assess the implementation

The API publishes an OpenAPI contract. The web repository includes unit tests for catalogue search and checkout logic, component tests for seller and admin flows, and integration tests that connect the UI to the API client through mocked HTTP. The engineering documentation includes setup instructions for running the web app, API and Supabase locally.

[Read the API contract](https://github.com/MakomaneTau/marketplace-api/blob/main/docs/openapi.yaml) · [Read the web setup and test instructions](https://github.com/MakomaneTau/marketplace-web#readme)
