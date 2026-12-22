# AquaFuel Lab Store

E-commerce demo for a fictional vitamin tablet brand, built with Next.js, Sanity CMS, and Stripe. Includes an AI shopping assistant that recommends products and lets users add them directly to the cart.


Live site: https://aquafuel-lab-store.vercel.app/

![Preview](./docs/preview.jpg)

## Features

The base storefront started from a JSMastery tutorial, which I rebranded and extended with a custom backend and an AI shopping assistant.

- **Streaming AI chat:** Real-time responses built with Vercel AI SDK and Gemini 2.5 Flash.
- **In-chat product cards:** Uses tool calling (`showProductCard`) to render product cards with the Sanity image, price, and an "Add to cart" button connected directly to the store's cart state.
- **Dynamic product validation:** `/api/chat` fetches current product slugs from Sanity and builds a Zod `z.enum` schema on each request. This limits tool calls to real products in the CMS and updates automatically when the catalog changes.
- **Rate limiting:** Protects the `/api/chat` endpoint from spam and abuse using Upstash Redis.
- **Headless CMS & checkout:** Products and images are managed in Sanity CMS, cart state is handled with React Context, and checkout runs through Stripe.


## How the AI chat works

Each message goes through `/api/chat`, which runs a simple pipeline before streaming a reply from Gemini 2.5 Flash:

1. Checks the user's IP against the Upstash Redis rate limit.
2. Fetches the live product catalog from Sanity (names, prices, images, slugs) and builds the Zod `z.enum` schema for the `showProductCard` tool.
3. Combines the live Sanity catalog with a local store knowledge file (FAQ, ingredients, shipping info) into the system prompt.
4. Streams the response back to `ChatBot.jsx` via Vercel AI SDK. When a product is recommended or user asks about product, Gemini calls `showProductCard` with matching Sanity slugs so the UI can render live product cards with cart actions.

A couple of practical issues I had to solve along the way:

- **Card rendering order:** Gemini usually calls `showProductCard` before writing the text reply, which caused cards to jump above the message bubble mid-stream. In `ChatBot.jsx`, message parts are split by type so text always streams on top and cards render underneath once the response finishes.
- **Keeping tool calls predictable:** With default model settings, Gemini would either skip tool calls or attach product cards to general pricing and FAQ questions. Lowering the temperature (`0.2`), setting a small thinking budget (`256`), and adding explicit "when not to call" rules to the system prompt made the behavior much more consistent.



## Stack

- Next.js (App Router), React, JavaScript
- Vercel AI SDK v6, Gemini 2.5 Flash, Zod
- Sanity CMS
- Stripe
- Upstash Redis

## Running locally

```bash
git clone https://github.com/jonijjoke/aquafuel-lab-store.git
cd aquafuel-lab-store
npm install
```

Create a `.env.local` file in the project root:

```env
GOOGLE_GENERATIVE_AI_API_KEY=
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_TOKEN=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Start the dev server:

```bash
npm run dev
```
