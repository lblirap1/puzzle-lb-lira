import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged,
  User,
  sendPasswordResetEmail,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider, facebookProvider,  clientDB as db } from '@/config/firebase.client';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { doc, setDoc ,getDoc, updateDoc } from 'firebase/firestore';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button"; // Ensure you have this ready
import withTranslation from '@/hoc/withTranslation';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  showAds: boolean;
  hasPaid: boolean;
  updateShowAds: (value: boolean) => void;
   attemptDisableAds: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  logOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode; t?: (key: string) => string }> = ({ children, t = (key) =>  {
    console.warn('Translation function not defined for:', key);
    return key;
  },// Add fallback for t if undefined

 }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [showAds, setShowAds] = useState(true);
  const [hasPaid, setHasPaid] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false); // Modal visibility

  // Update "Show Ads" in Firestore
  const updateShowAds = async (value) => {
  setShowAds(value);
  if (user) {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, { showAds: value });
    } catch (error) {
      console.error("Error updating showAds in Firestore:", error);
      toast({
        title: "Update Failed",
        description: "Could not update ad settings.",
        variant: "destructive"
      });
    }
  }
};

 // Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setShowAds(data.showAds ?? true);
          setHasPaid(data.hasPaid ?? false);
        }
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Welcome back!",
        description: "You have successfully signed in.",
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Sign In Error",
        description: error.message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const attemptDisableAds = async () => {
  if (hasPaid) {
    await updateShowAds(false);
  } else {
    setIsPaymentModalOpen(true); // Open payment modal
    }
  };

  // PayPal integration inside modal
  useEffect(() => {
    if (isPaymentModalOpen) {
      const paypalScript = document.createElement("script");
      paypalScript.src = "https://www.paypal.com/sdk/js?client-id=AY3QouZ4fAAO14fAm9x6v6zT6iIVqm2gdJ1a5kOikfkFv49cVbhnrK-5EM-Oohn0vbCcOOH3Afll2N2Z&components=buttons,marks,funding-eligibility&currency=EUR";
      paypalScript.async = true;
      paypalScript.onload = () => {
         const paypalContainer = document.getElementById("paypal-button-container");
        if (!paypalContainer) return;
        window.paypal.Buttons({
          createOrder: (data, actions) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: "5.00", // Price in Euros
                },
              },
            ],
            application_context: {
              shipping_preference: "NO_SHIPPING", // Excludes shipping address during the payment
            },
          });
        },
          
          onApprove: async (data, actions) => {
            const details = await actions.order.capture();
            console.log("Transaction details:", details); // Log payment success

            // Update Firestore and local state to indicate payment success
            await updateShowAds(false);
            setHasPaid(true);
            setIsPaymentModalOpen(false);

            // Show success message
            toast({
  title: t('paymentSuccessful'),
  description: t('paymentSuccessDescription'),
});
          },
          onError: (err) => {
            console.error("Payment error:", err);
           toast({
  title: t('paymentFailed'),
  description: t('paymentFailedDescription'),
  variant: "destructive",
});
          },
        }).render("#paypal-button-container"); // Render PayPal buttons
      };

      document.body.appendChild(paypalScript);
}
      return () => {
  const paypalContainer = document.getElementById("paypal-button-container");
  if (paypalContainer) 
    paypalContainer.innerHTML = ""; // Clear PayPal button container
  
};

    
  }, [isPaymentModalOpen]);
 


  const signUp = async (email: string, password: string, name: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create Firestore document with default statistics
      await setDoc(doc(db, "users", user.uid), {
        name: name,
        email: user.email,
        showAds: true, // default to true
        hasPaid : false,

        createdAt: new Date().toISOString(),
        completedPuzzleAttempts: {},
        statistics: {
          totalPuzzlesPlayed: 0,
          puzzlesRemaining: 0,
          puzzlesCompleted: 0,
          puzzlesIncomplete: 0,
          maxTimeSpent: 0,
          minTimeSpent: 0,
        }
      });

      // Update Auth Profile
      await updateProfile(user, {
        displayName: name
      });

      toast({
        title: "Account created!",
        description: "Your account has been successfully created.",
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Sign Up Error",
        description: error.message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const logOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
      navigate('/auth');
    } catch (error: any) {
      toast({
        title: "Sign Out Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "Password Reset Email Sent",
        description: "Check your email for the password reset link.",
      });
    } catch (error: any) {
      toast({
        title: "Password Reset Error",
        description: error.message,
        variant: "destructive",
      });
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast({
        title: "Welcome!",
        description: "You have successfully signed in with Google.",
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Google Sign In Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const signInWithFacebook = async () => {
    try {
      await signInWithPopup(auth, facebookProvider);
      toast({
        title: "Welcome!",
        description: "You have successfully signed in with Facebook.",
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Facebook Sign In Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
  <AuthContext.Provider
    value={{
      user,
      loading,
      showAds,
      hasPaid,
      updateShowAds,
      attemptDisableAds,
      signIn,
      signUp,
      logOut,
      resetPassword,
      signInWithGoogle,
      signInWithFacebook,
    }}
  >
    {/* Render the rest of your application */}
    {children}

    {/* Render Subscribe Button
    <button
      className="underline text-primary"
      onClick={attemptDisableAds} // Open modal when "Subscribe" is clicked
    >
      Subscribe Now
    </button> */}

    {/* Payment Modal */}
    {isPaymentModalOpen && (
  <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
    <DialogContent
  className="max-w-md w-full bg-white p-6 rounded-md shadow-md max-h-[85vh] overflow-y-auto"
>
  <DialogHeader>
    <DialogTitle className="text-center font-bold text-lg">
      {t('subscribeToRemoveAds')}
    </DialogTitle>
    <p className="text-gray-600 text-sm mt-1" id="modal-description">
      {t('paymentInstructions')}
    </p>
  </DialogHeader>
  <div
    id="paypal-button-container"
    className="py-4 px-2 flex justify-center items-center"
  ></div>
  <DialogFooter>
    <Button
      onClick={() => setIsPaymentModalOpen(false)}
      variant="outline"
      className="primary-button text-black w-full hover:text-gold hover:bg-black"
    >
      {t('cancel')}
    </Button>
  </DialogFooter>
</DialogContent>
  </Dialog>
)}
  </AuthContext.Provider>
);
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default withTranslation(AuthProvider);