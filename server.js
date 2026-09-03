require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── Config ──────────────────────────────────────────────────────────────────
const ZOHO_ACCOUNT_ID = process.env.ZOHO_ACCOUNT_ID;
const ZOHO_OAUTH_TOKEN = process.env.ZOHO_OAUTH_TOKEN;
const ZOHO_API_KEY = process.env.ZOHO_API_KEY;
const SANDBOX_BASE_URL = "https://paymentssandbox.zoho.in/api/v1";

// ─── API 1: Create Payment Session (for Widget) ─────────────────────────────
app.post("/api/create-session", async (req, res) => {
  const { amount, description } = req.body;

  if (!ZOHO_ACCOUNT_ID || !ZOHO_OAUTH_TOKEN) {
    return res.status(400).json({ error: "Missing ZOHO_ACCOUNT_ID or ZOHO_OAUTH_TOKEN in .env" });
  }

  try {
    const response = await fetch(
      `${SANDBOX_BASE_URL}/paymentsessions?account_id=${ZOHO_ACCOUNT_ID}`,
      {
        method: "POST",
        headers: {
          Authorization: `Zoho-oauthtoken ${ZOHO_OAUTH_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          currency: "INR",
          description: description || "Test Payment",
        }),
      }
    );

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const text = await response.text();
      console.error("Non-JSON response from Zoho:", response.status, text.substring(0, 200));
      return res.status(502).json({
        error: "Zoho returned a non-JSON response. Check your OAuth token and Account ID.",
        status: response.status,
      });
    }

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error("Create session error:", error);
    res.status(500).json({ error: "Failed to create payment session" });
  }
});

// ─── API 2: Create Payment Link ─────────────────────────────────────────────
app.post("/api/create-payment-link", async (req, res) => {
  const { amount, description, email } = req.body;

  if (!ZOHO_ACCOUNT_ID || !ZOHO_OAUTH_TOKEN) {
    return res.status(400).json({ error: "Missing ZOHO_ACCOUNT_ID or ZOHO_OAUTH_TOKEN in .env" });
  }

  try {
    const response = await fetch(
      `${SANDBOX_BASE_URL}/paymentlinks?account_id=${ZOHO_ACCOUNT_ID}`,
      {
        method: "POST",
        headers: {
          Authorization: `Zoho-oauthtoken ${ZOHO_OAUTH_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          currency: "INR",
          description: description || "Payment Link",
          email: email || undefined,
        }),
      }
    );

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const text = await response.text();
      console.error("Non-JSON response from Zoho:", response.status, text.substring(0, 200));
      return res.status(502).json({
        error: "Zoho returned a non-JSON response. Check your OAuth token and Account ID.",
        status: response.status,
      });
    }

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error("Create payment link error:", error);
    res.status(500).json({ error: "Failed to create payment link" });
  }
});

// ─── Serve config to frontend (only non-sensitive data) ──────────────────────
app.get("/api/config", (req, res) => {
  res.json({
    account_id: ZOHO_ACCOUNT_ID,
    api_key: ZOHO_API_KEY,
  });
});

// ─── Start Server ────────────────────────────────────────────────────────────
// Catalyst AppSail injects the listen port via X_ZOHO_CATALYST_LISTEN_PORT
const PORT = process.env.X_ZOHO_CATALYST_LISTEN_PORT || process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
