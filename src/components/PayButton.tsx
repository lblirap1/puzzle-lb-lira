import { useEffect } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { clientDB as db, auth } from "@/config/firebase.client";

declare global {
  interface Window {
    paypal: any;
  }
}

export default function PayButton() {
  useEffect(() => {
    const loadPayPalScript = () => {
      const paypalScript = document.createElement("script");
      paypalScript.src = "https://www.paypal.com/sdk/js?client-id=AY3QouZ4fAAO14fAm9x6v6zT6iIVqm2gdJ1a5kOikfkFv49cVbhnrK-5EM-Oohn0vbCcOOH3Afll2N2Z";
      paypalScript.async = true;
      paypalScript.onload = () => {
        if (window.paypal) {
          window.paypal.Buttons({
            createOrder: (data: any, actions: any) => {
              return actions.order.create({
                purchase_units: [
                  {
                    amount: {
                      value: "5.00", // Customize price
                    },
                  },
                ],
              });
            },
            onApprove: async (data: any, actions: any) => {
              const details = await actions.order.capture();
              const user = auth.currentUser;
              if (!user) {
                alert("No authenticated user found.");
                return;
              }

              try {
                await updateDoc(doc(db, "users", user.uid), {
                  hasPaid: true,
                  showAds: false,
                });
                alert("Payment successful—Ads removed!");
              } catch (err) {
                console.error("Firestore update failed", err);
              }
            },
            onError: (err: any) => {
              console.error("PayPal error", err);
            },
          }).render("#paypal-button-container");
        }
      };

      document.body.appendChild(paypalScript);
    };

    if (!window.paypal) {
      loadPayPalScript();
    }
  }, []);

  return <div id="paypal-button-container"></div>;
}
