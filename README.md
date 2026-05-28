# Zoho Payments India - Sandbox Demo App

A simple web app demonstrating two Zoho Payments India API features using the **Sandbox** environment:

1. **Initiate Payment Widget** - Creates a payment session and opens the Zoho Payments checkout widget
2. **Create Payment Link** - Generates a shareable payment link via the API

## Architecture

```
┌─────────────┐        ┌──────────────┐        ┌─────────────────────────┐
│  Browser    │ ──────▶│  Express.js  │ ──────▶│  Zoho Payments Sandbox  │
│  (Frontend) │◀────── │  (Backend)   │◀────── │  API                    │
└─────────────┘        └──────────────┘        └─────────────────────────┘
```

- **Frontend** (`public/index.html`): Simple HTML page with two forms
- **Backend** (`server.js`): Express server that proxies requests to Zoho Payments API
- **Sandbox Base URL**: `https://paymentssandbox.zoho.in/api/v1`

## Prerequisites

1. A Zoho Payments Sandbox account — log in at [https://paymentssandbox.zoho.in](https://paymentssandbox.zoho.in)
2. Contact Zoho support to enable Sandbox if not already enabled
3. Node.js 18+ installed

## Setup

### 1. Get Your Sandbox Credentials

| Credential | Where to Find |
|---|---|
| **Account ID** | Sandbox Portal → Settings → Account Details |
| **OAuth Token** | Register app at [Zoho Developer Console](https://api-console.zoho.in/add?client_type=ORG), then generate token with scope `ZohoPaySandbox.payments.CREATE,ZohoPaySandbox.payments.READ` |
| **API Key** | Sandbox Portal → Settings → Developer Space |

> **OAuth SOID for Sandbox**: Use `zohopaysandbox.{your_account_id}` when generating the authorization URL.

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your actual credentials:

```env
ZOHO_ACCOUNT_ID=your_account_id_here
ZOHO_OAUTH_TOKEN=your_oauth_token_here
ZOHO_API_KEY=your_api_key_here
PORT=3000
```

### 3. Install Dependencies & Run

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

### Option 1: Payment Widget Flow

1. User enters amount and clicks "Open Payment Widget"
2. Backend calls `POST /paymentsessions?account_id=XXX` to create a session
3. Frontend receives `payments_session_id` and opens the Zoho checkout widget (in test mode)
4. User completes payment in the widget
5. Widget returns `payment_id` on success

### Option 2: Payment Link Flow

1. User enters amount, description, and optional email
2. Backend calls `POST /paymentlinks?account_id=XXX` to create a link
3. API returns a shareable URL that the customer can use to pay

## API Endpoints (Backend)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/create-session` | Creates a payment session for the widget |
| POST | `/api/create-payment-link` | Creates a payment link |
| GET | `/api/config` | Returns non-sensitive config (account_id, api_key) for frontend |

## Sandbox Testing

Use these test credentials when paying through the widget:

- **Test UPI**: Use amounts ending in `00` for success (e.g., ₹100.00)
- **Test Cards**: Refer to [Zoho Sandbox Testing Docs](https://www.zoho.com/in/payments/developerdocs/sandbox/testing/)

## File Structure

```
Payments/
├── server.js          # Express backend (API proxy to Zoho)
├── public/
│   └── index.html     # Frontend UI (single HTML file)
├── .env.example       # Environment variable template
├── package.json       # Node.js dependencies
└── README.md          # This file
```

## Going Live

To switch from Sandbox to Production:

1. Replace `ZOHO_OAUTH_TOKEN` with a production token (scope: `ZohoPay.payments.CREATE`)
2. Change `SANDBOX_BASE_URL` in `server.js` from `https://paymentssandbox.zoho.in/api/v1` to `https://payments.zoho.in/api/v1`
3. Remove `is_test_mode: true` from the widget config in `index.html`
4. Use production `ZOHO_ACCOUNT_ID` and `ZOHO_API_KEY`

## References

- [Zoho Payments API Docs](https://www.zoho.com/in/payments/api/v1/introduction/)
- [Sandbox Developer Docs](https://www.zoho.com/in/payments/developerdocs/sandbox/)
- [Widget Integration Guide](https://www.zoho.com/in/payments/developerdocs/web-integration/integrate-widget/)
- [Payment Links API](https://www.zoho.com/in/payments/api/v1/payment-links/)
