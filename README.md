# PrettyWell — Next.js storefront

A modern, editorial reimagining of the PrettyWell skincare storefront, built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and a small set of Radix-powered UI primitives. Frontend-only: products, banners, and orders are mocked locally.

## Stack

- Next.js 14 (App Router)
- TypeScript, Tailwind CSS
- Radix UI primitives (Dialog, Dropdown, Slot)
- `framer-motion` for tasteful motion
- `zustand` for the cart store
- `lucide-react` for icons

## Development

```bash
cd next-app
npm install
npm run dev
```

App runs on [http://localhost:3001](http://localhost:3001).

## Structure

```
app/
  (shop)/
    products/             catalog + [slug] detail
    cart/                 shopping cart
    checkout/             checkout flow (UI only)
    account/              login / register / orders
    about, vision,
    contact, stores,
    membership,
    distributor/          content pages
components/
  layout/                 header, footer, mobile-nav
  home/                   landing-page sections
  products/               product card, grid, filters, gallery
  cart/                   cart UI
  account/                account UI
  common/                 locale switcher, promo bar, scroll reveal
  ui/                     button, sheet, dropdown, input, etc.
lib/
  data/                   mock products, categories, banners
  i18n.ts                 ID / EN dictionary
  store/cart.ts           zustand cart store
  utils.ts                cn(), formatIDR(), slugify()
styles/globals.css        design tokens + base styles
```

## Languages

ID (default) / EN toggle in the header. Strings live in `lib/i18n.ts`.

## Brand

Editorial direction: warm cream paper, deep plum-burgundy brand color (committed strategy), soft blush, peach CTA, quiet sage. Fraunces serif paired with Inter. Asymmetric editorial layout, generous whitespace, hairline dividers.
