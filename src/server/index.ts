// server/index.ts
import express from "express";
import bodyParser from "body-parser";
import { verifyAndHandleWebhook } from "./verifyPayment";

const app = express();
const PORT = 5000;

app.use(bodyParser.json({ type: "application/json" }));

app.post("/paypal/webhook", verifyAndHandleWebhook);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
