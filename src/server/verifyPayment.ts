import { Request, Response } from "express";
import fetch from "node-fetch";
import { adminDB as db } from "@/config/firebase.server"; // Use Admin SDK for server-side
import dotenv from "dotenv";
dotenv.config();

export async function verifyAndHandleWebhook(req: Request, res: Response) {
  const webhookEvent = req.body;

  try {
    // Validate PayPal webhook headers
    const requiredHeaders = [
      "paypal-auth-algo",
      "paypal-cert-url",
      "paypal-transmission-id",
      "paypal-transmission-sig",
      "paypal-transmission-time",
    ];
    for (const header of requiredHeaders) {
      if (!req.headers[header]) {
        console.error(`Missing header: ${header}`);
        return res.status(400).send("Bad request: Missing required headers");
      }
    }

    const accessToken = await getAccessToken();

    const response = await fetch(
      `https://api-m.paypal.com/v1/notifications/verify-webhook-signature`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          auth_algo: req.headers["paypal-auth-algo"],
          cert_url: req.headers["paypal-cert-url"],
          transmission_id: req.headers["paypal-transmission-id"],
          transmission_sig: req.headers["paypal-transmission-sig"],
          transmission_time: req.headers["paypal-transmission-time"],
          webhook_id: process.env.PAYPAL_WEBHOOK_ID,
          webhook_event: webhookEvent,
        }),
      }
    );

    const verifyResult = await response.json();

    if (verifyResult.verification_status === "SUCCESS") {
      const payerId = webhookEvent.resource.payer.payer_id;
      const customUserId = webhookEvent.resource.custom; // If sent from the client

if (!customUserId) {
  console.error("Custom User ID missing from webhook event.");
  return res.status(400).send("Invalid webhook payload");
}


      if (customUserId) {
        try {
          await db.collection("users").doc(customUserId).update({
            hasPaid: true,
            showAds: false,
          });
          console.log("Payment verified and user updated:", customUserId);
        } catch (firestoreError) {
          console.error("Firestore update failed:", firestoreError);
          return res.status(500).send("Failed to update user in Firestore");
        }
      } else {
        console.error("Custom User ID is missing in webhook event");
      }

      return res.status(200).send("Webhook verified and processed");
    } else {
      console.error("Webhook verification failed:", verifyResult);
      return res.status(400).send("Verification failed");
    }
  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(500).send("Server error");
  }
}

async function getAccessToken() {
  try {
    const response = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(
            `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
          ).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("PayPal token error:", error);
      throw new Error("Failed to get PayPal access token");
    }

    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error("AccessToken error:", error);
    throw error;
  }
}
