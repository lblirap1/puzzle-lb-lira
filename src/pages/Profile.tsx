import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getUserStats, getAllGameProgress, deleteGameProgress } from "@/services/userProgress";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { useGame } from '@/context/GameContext';
import Navbar from '@/components/Navbar';
import { doc, setDoc, getDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { clientDB as db } from "@/config/firebase.client";
import { updateProfile } from "firebase/auth";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { playTouchSound } from '@/utils/audioUtils';
import withTranslation from '@/hoc/withTranslation';


const Profile = ({ t }: { t: (key: string) => string }) => {
  const { user, signInWithGoogle, logOut , resetPassword, updateShowAds } = useAuth();
  const navigate = useNavigate();
  const { statistics, language } = useGame();
  const { toast } = useToast();
  const [userName, setUserName] = useState<string>("");
  const [showAds, setShowAds] = useState<boolean>(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const {  attemptDisableAds } = useAuth();

// Load showAds from Firestore when user loads
useEffect(() => {
  const loadShowAds = async () => {
    if (user?.uid) {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        setShowAds(userDoc.data().showAds !== false); // default true if not set
      }
    }
  };
  loadShowAds();
}, [user]);

// Function to update showAds in Firestore
const handleToggleAds = async (value: boolean) => {
  if (!user) return;
  setShowAds(value);
  await updateDoc(doc(db, "users", user.uid), { showAds: value });
};

  useEffect(() => {
    if (!user) {
      navigate("/auth"); // or "/login" or your auth route
    }
  }, [user, navigate]);

  useEffect(() => {
    const loadUserData = async () => {
      if (user?.uid) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setUserName(userDoc.data().name || "");
        }
      }
    };
    
    loadUserData();
  }, [user]);
  
  const savedGames = getAllGameProgress();

const handleChangeName = async () => {
  if (!newName || !user) return;
  
  try {
    await updateProfile(user, {
      displayName: newName
    });

    await updateDoc(doc(db, "users", user.uid), {
      name: newName
    });

    setUserName(newName);
    setIsDialogOpen(false);
    setNewName("");

    toast({
      title: "Success",
      description: "Your name has been updated successfully.",
    });
  } catch (error) {
    console.error("Error updating name:", error);
    toast({
      title: "Error",
      description: "Failed to update your name. Please try again.",
      variant: "destructive"
    });
  }
};

  const handleContinueGame = (gameId: string) => {
    navigate(`/game?id=${gameId}`);
  };

  const handleDeleteGame = (gameId: string) => {
    if (window.confirm("Are you sure you want to delete this saved game?")) {
      deleteGameProgress(gameId);
      navigate(0);
    }
  };

  const saveUserToFirestore = async (userCredential: any, name: string) => {
    const user = userCredential.user;
    
    try {
      await setDoc(doc(db, "users", user.uid), {
        name: name,
        email: user.email,
        createdAt: new Date().toISOString()
      });
      
      // Update Auth Profile
      await user.updateProfile({
        displayName: name
      });
      
      return true;
    } catch (error) {
      console.error("Error saving user data:", error);
      return false;
    }
  };

  useEffect(() => {
  if (user?.uid) {
    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (docSnapshot) => {
      if (docSnapshot.exists()) {
        setShowAds(docSnapshot.data().showAds !== false); // Update state in real-time
      }
    });

    // Cleanup the listener on component unmount
    return () => unsubscribe();
  }
}, [user]);


  

 


  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Navbar />
      <CardContent>
        <div>
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold"
            onClick={() =>{playTouchSound(); navigate('/settings')}}
          >
            <ArrowLeft size={20} />
            <span>
              {t('backToSettings')}
            </span>
          </button>
        </div>
      </CardContent>
      <Card className="w-full max-w-3xl mx-auto mb-8 flex flex-col justify-center">
        <CardContent>
          <CardHeader>
            <CardTitle>
              {t('profile')}
            </CardTitle>
            <CardDescription>
              {t('yourGameProfile')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xl font-semibold break-words">
                  {t('name')}: {userName || t('notSet')}
                </p>
                <Button
                  onClick={() => { playTouchSound(); setIsDialogOpen(true); }}
                  className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
                >
                  {t('changeName')}
                </Button>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xl font-semibold break-words">
                  {t('email')}: {user?.email}
                </p>
                <Button
                  onClick={() => { playTouchSound(); user?.email && resetPassword(user.email); }}
                  className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
                >
                  {t('resetPassword')}
                </Button>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xl font-semibold break-words">
                 {t('Plan')}: {showAds ? t('free Plan') : t('Paid Plan')}
  </p>
  <div className="flex items-center">
  {showAds ? (
    <button
      onClick={() => attemptDisableAds()}
      className="primary-button padding-top-1!important padding-bottom-1 w-full sm:w-auto hover:text-gold hover:bg-black"
    >
      Disable Ads
    </button>
  ) : (
    <span className="text-lg font-semibold">Ads Disabled</span> // Render text instead of the button
  )}
</div>


              </div>
            </div>
            <Separator className="my-4" />
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button
              onClick={() => { playTouchSound(); logOut(); }}
              className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
            >
              {t('signOut')}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {t('changeName')}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="name"
                className="col-span-4"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t('enterNewName')}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() =>{playTouchSound(); setIsDialogOpen(false)}}
              variant="outline"
            >
              {t('cancel')}
            </Button>
            <Button
              onClick={() => { playTouchSound(); handleChangeName(); }}
              disabled={!newName}
            >
              {t('saveChanges')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default withTranslation(Profile);
