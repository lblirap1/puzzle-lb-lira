import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut, 
  onAuthStateChanged,
  User,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider, facebookProvider,  clientDB as db } from '@/config/firebase.client';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { doc, setDoc ,getDoc, updateDoc } from 'firebase/firestore';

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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [showAds, setShowAds] = useState(true);
  const [hasPaid, setHasPaid] = useState(false);

  const updateShowAds = async (value: boolean) => {
  setShowAds(value);
  if (user) {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, { showAds: value });
    } catch (error: any) {
      console.error("Error updating showAds in Firestore:", error.message);
      toast({
        title: "Update Failed",
        description: "Could not update ad settings.",
        variant: "destructive"
      });
    }
  }
};

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
  const data = userSnap.data();
  if (data.showAds !== undefined) {
    setShowAds(data.showAds);
  }
  if (data.hasPaid !== undefined) {
    setHasPaid(data.hasPaid);
  }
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
    toast({
      title: "Remove Ads?",
      description: "You need to subscribe to remove ads.",
      action: (
        <button
          className="underline text-primary"
          onClick={() => navigate('/subscribe')}
        >
          Subscribe Now
        </button>
      ),
    });
  }
};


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
    <AuthContext.Provider value={{ 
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
      signInWithFacebook 
    }}>
      {children}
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
