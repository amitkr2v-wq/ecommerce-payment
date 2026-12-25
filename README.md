# E-Commerce Website with Razorpay

A small React storefront and Express API with product listing, cart quantities, server-created Razorpay orders and payment-signature verification.

## Requirements
Node.js 18+, npm and a Razorpay test account.

## Setup
1. Copy `server/.env.example` to `server/.env` and add your Razorpay **test** key ID and secret.
2. In `server/`: `npm install` then `npm run dev`.
3. Copy `client/.env.example` to `client/.env`.
4. In `client/`: `npm install` then `npm run dev`.
5. Open http://localhost:5174.

## Security notes
- Never put the Razorpay secret in frontend code or commit `.env`.
- The server calculates order totals from its own product catalogue.
- This demo verifies the payment signature, but a production store also needs persistent orders, webhook verification, inventory management, authentication, idempotency and server-side order-status reconciliation.
- Use test mode only while developing.
