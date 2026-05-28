# Understanding Zoho Payments API — Reference Notes

*A companion document for the support agent training deck. Each section explains the core concept and a few related ideas worth knowing.*

---

## 1. The Internet, Demystified

The internet is a network of networks — millions of computers passing messages to each other with no central authority. When you load a webpage, your computer is just one node asking another node for information.

**Related concepts:**
- **Packets** — Data isn't sent as one big chunk. It's broken into small numbered packets, sent independently, and reassembled at the destination. If one packet is lost, only that piece is re-sent.
- **DNS (Domain Name System)** — The internet's phonebook. Translates human names like `zoho.com` into machine addresses like `136.143.190.10`.
- **HTTPS** — The encrypted version of HTTP. The "S" stands for Secure. Anything involving money, login credentials, or personal data must use HTTPS.

---

## 2. The Mental Model: An API is a Waiter

An API (Application Programming Interface) is a structured way for two programs to talk. You don't access another company's database directly — you send a polite, well-formatted request, and they send back a polite, well-formatted response.

**Related concepts:**
- **Client** — The one asking (the merchant's website or app).
- **Server** — The one answering (Zoho Payments).
- **Request / Response** — Every interaction is exactly one of each. No more, no less.

---

## 3. HTTP — How Apps Talk

HTTP (HyperText Transfer Protocol) is the language APIs speak. Every conversation is one request out, one response back — like sending a letter and waiting for a reply.

**Related concepts:**
- **Headers** — Metadata about the request (who's asking, what format, auth token).
- **Body** — The actual content of the request (the payment details, customer info, etc.).
- **HTTPS vs HTTP** — Always HTTPS for payments. HTTP is plain text and anyone on the network can read it.

---

## 4. REST — The Architecture

REST (Representational State Transfer) is the most common style of API design. Three properties define it:

- **Representational** — Data is exchanged in a standard format, almost always JSON.
- **Stateless** — Each request is independent. The server doesn't remember you from the last call, so you must include your credentials every time.
- **Transfer** — Data moves using standard HTTP verbs.

**Related concepts:**
- **JSON** — JavaScript Object Notation. A simple, readable format of key-value pairs. Most API responses you'll inspect are JSON.
- **Endpoint** — A specific URL that performs a specific function, e.g. `/payment_sessions`.

---

## 5. CRUD — The Four Operations

Almost everything an API does falls into one of four operations:

| Verb   | Operation | Example                  |
|--------|-----------|--------------------------|
| GET    | Read      | Retrieve a payment       |
| POST   | Create    | Create a payment session |
| PUT    | Update    | Update a payment link    |
| DELETE | Delete    | Cancel a payment link    |

**Related concepts:**
- **PATCH** — A partial update (changes some fields, not all). Less common than PUT but worth recognizing.
- **Resource** — The "thing" being acted on (a payment, a customer, a refund).

---

## 6. Idempotence — The "Don't Charge Me Twice" Rule

An idempotent operation produces the same result no matter how many times you call it. Payment APIs use **idempotency keys** — a unique tag sent with each request — so duplicate clicks don't become duplicate charges.

**Related concepts:**
- **Current state in Zoho Payments** — Public idempotency keys are not yet exposed. Stripe is the reference implementation worth knowing about.
- **Retry logic** — Without idempotency, retrying a failed payment is risky. With it, retries are safe.

---

## 7. Live Demo — jsonplaceholder

A free, public, no-auth practice API. Useful for learning the mechanics of HTTP requests without worrying about credentials or breaking anything.

**Related concepts:**
- **Postman / Insomnia** — Desktop tools for sending API requests by hand. Essential for debugging tickets.
- **curl** — A command-line tool that does the same thing. You'll see curl examples all over Zoho documentation.

---

## 8. Status Codes — Reading the Response

The first three digits of every HTTP response tell you what happened. The first digit alone tells you the category:

- **2xx — Success.** Everything worked. (200 OK, 201 Created, 204 No Content)
- **4xx — Caller's fault.** Check the request. (400 Bad Request, 401 Unauthorized, 404 Not Found, 429 Too Many Requests)
- **5xx — Server's fault.** Escalate. (500 Internal Error, 502 Bad Gateway, 503 Unavailable)

**Related concepts:**
- **401 vs 403** — 401 means "I don't know who you are" (auth missing/invalid). 403 means "I know who you are, but you can't do this" (permission denied).
- **429 Too Many Requests** — Rate limiting. The merchant is sending too many calls too fast.

---

## 9. Bridging Concepts — Key Terms

Vocabulary that comes up constantly:

- **Frontend** — What the customer sees and clicks (the Pay button, the form).
- **Backend** — The server-side logic and data handling. Where business rules live.
- **Database** — Persistent storage for things that need to last (orders, customers, transactions).
- **Authentication** — Proving who you are. ("I'm Ravi.")
- **Authorization** — What you're allowed to do once you're in. ("Ravi can view payments but can't issue refunds.")

**Related concepts:**
- **Session** — A short-lived "you are logged in" state.
- **Token** — A string that represents your identity in API calls.

---

## 10. Auth Flow — OAuth 2.0

Zoho Payments uses OAuth 2.0 for authentication. Two tokens are involved:

- **Refresh token** — Long-lived. Your master key. Used to generate new access tokens. Treated like a password.
- **Access token** — Short-lived (about 1 hour). Attached to every API request in the `Authorization` header.

Header format:
```
Authorization: Zoho-oauthtoken <access_token>
```

**Related concepts:**
- **Token expiry** — A 401 error often means the access token expired and needs to be refreshed.
- **Scope** — What the token is allowed to access (read-only, full access, etc.).

---

## 11. Two Ways to Collect a Payment

Merchants integrate Zoho Payments in one of two ways:

- **Direct Widget** — Embedded directly in the merchant's site. Customer never leaves the page.
- **Payment Links** — A shareable URL the merchant sends via WhatsApp, email, or SMS. Customer pays on a Zoho-hosted page.

**Related concepts:**
- **Hosted page** — A page served by Zoho, not the merchant. Reduces compliance burden on the merchant.
- **Checkout experience** — The full payment journey from "Pay Now" to confirmation.

---

## 12. Use Case 1 — Direct Widget Flow

The end-to-end sequence:

1. Get access and refresh tokens — `POST /auth`
2. Merchant server creates a payment session — `POST /payment_sessions`
3. Merchant page loads the widget with the session ID
4. Customer pays through the widget
5. Zoho processes and returns status via callback
6. Merchant page reads the response and updates the UI

**Common failure points:**
- Step 2 — invalid session creation (check request body).
- Step 3 — widget fails to load (check session ID and JS console).
- Step 5/6 — payment succeeded but UI didn't update (callback handling issue).

---

## 13. Use Case 2 — Payment Links Flow

The end-to-end sequence:

1. Get access and refresh tokens — `POST /auth`
2. Merchant server creates a payment link — `POST /paymentlinks`
3. Customer pays on the Zoho-hosted page
4. Zoho fires a webhook to the merchant server (optional)
5. Merchant receives the notification and runs a custom workflow

**Common failure points:**
- Step 2 — invalid link parameters (check amount, currency, expiry).
- Step 4 — webhook not received (check the merchant's webhook URL is reachable).

---

## 14. Live Demo — Local App

Watching a real merchant integration run live. The goal is to see the access token in the headers, the JSON body of each request, and the response coming back. Inspecting real traffic is the single best way to internalize the flow.

**Related concepts:**
- **Browser DevTools (Network tab)** — Lets you see every API call a webpage makes.
- **Server logs** — Where backend-to-Zoho calls show up. Often required for debugging.

---

## 15. Other Key APIs

Beyond payment creation, the support-relevant APIs are:

- **Customers** — Create or retrieve customer profiles.
- **Payments** — Retrieve payment details or list payments.
- **Refunds** — Issue partial or full refunds. *The most common ticket source.*
- **Mandates** — Recurring UPI auto-debits (subscriptions).
- **Payouts** — Retrieve payout/settlement details.

**Related concepts:**
- **Settlement** — When money actually lands in the merchant's bank account, separate from when the payment succeeded.
- **Reconciliation** — Matching payments to payouts. A frequent merchant question.

---

## 16. Webhooks — The Reverse Direction

So far everything has been merchant → Zoho. **Webhooks flip the direction**. The merchant gives Zoho a URL, and Zoho POSTs event data to that URL when something happens.

Common events:
- `payment.success`
- `payment.failed`
- `refund.completed`

**Related concepts:**
- **Webhook signature** — A cryptographic stamp on the webhook so the merchant knows it really came from Zoho.
- **Retries** — If the merchant's server is down, Zoho retries the webhook on a schedule.
- **"I didn't get notified"** — Almost always a merchant-side issue: their server was unreachable, or the URL is wrong.

---

## 17. The Triage Routine

Six steps for any API ticket:

1. **Identify** which API call the ticket is about.
2. **Read the status code** first — it narrows the cause immediately.
3. **Inspect request headers** — Is the token present? The account ID?
4. **Inspect the request body** — Valid JSON? All required fields?
5. **Inspect the response** — What did Zoho actually say?
6. **Resolve, ask, or escalate.**

**Why this order works:** Status codes filter 80% of cases in seconds. Headers catch auth issues. Body catches format issues. Response gives you Zoho's own diagnosis.

---

## Quick Glossary

| Term            | One-line meaning                                          |
|-----------------|-----------------------------------------------------------|
| API             | A waiter — structured request/response between programs   |
| HTTP / HTTPS    | The language of API calls; HTTPS is encrypted             |
| REST            | The most common API style — stateless, JSON, HTTP verbs   |
| JSON            | Readable text format of key-value pairs                   |
| CRUD            | Create, Read, Update, Delete — the four verb operations   |
| Endpoint        | A specific URL that does a specific thing                 |
| Token           | A string proving who you are in an API call               |
| OAuth 2.0       | Zoho's auth system — refresh token + access token         |
| Webhook         | A reverse API call — server calls you when events happen  |
| Idempotency     | Same request, same result, no duplicates                  |
| Status code     | 3-digit number telling you what happened (2xx/4xx/5xx)    |
| Frontend        | What the user sees                                        |
| Backend         | The engine behind the scenes                              |