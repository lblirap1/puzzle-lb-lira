// src/components/PayButton.tsx
import { useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db, auth } from '@/config/firebase';

declare global {
  interface Window {
    paypal: any;
  }
}

export default function PayButton() {
  useEffect(() => {
    if (window.paypal) {
      window.paypal.Buttons({
        createOrder: (data: any, actions: any) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: "5.00", // Change to your price
                },
              },
            ],
          });
        },
        onApprove: async (data: any, actions: any) => {
          const details = await actions.order.capture();
          const user = auth.currentUser;
          if (user) {
            await updateDoc(doc(db, "users", user.uid), {
              hasPaid: true,
              showAds: false,
            });
            alert("Payment successful — Ads removed!");
          }
        },
        onError: (err: any) => {
          console.error("PayPal error", err);
        },
      }).render("#paypal-button-container");
    }
  }, []);

  return <div id="paypal-button-container"></div>;
}
