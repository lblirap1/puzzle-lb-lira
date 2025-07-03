import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getUserStats, getAllGameProgress, deleteGameProgress } from "@/services/userProgress";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { useGame } from '@/context/GameContext';
import Navbar from '@/components/Navbar';
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { updateProfile } from "firebase/auth";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { playTouchSound } from '@/utils/audioUtils';

const Profile = () => {
  const { user, signInWithGoogle, logOut , resetPassword } = useAuth();
  const navigate = useNavigate();
  const { statistics, language } = useGame();
  const { toast } = useToast();
  const [userName, setUserName] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");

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
              {language === 'en' ? 'Back to Settings' : 'العودة إلى الإعدادات'}
            </span>
          </button>
        </div>
      </CardContent>
      <Card className="w-full max-w-3xl mx-auto mb-8 flex flex-col justify-center">
        <CardContent>
          <CardHeader>
            <CardTitle>
              {language === 'en' ? 'Profile' : 'الملف الشخصي'}
            </CardTitle>
            <CardDescription>
              {language === 'en' ? 'Your game profile' : 'ملفك الشخصي في اللعبة'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <div className="flex justify-between">
                <p className="text-xl font-semibold">
                  {language === 'en' ? 'Name:' : 'الاسم:'} {userName || (language === 'en' ? "Not set" : "غير محدد")}
                </p>
                <Button
                  onClick={() =>{playTouchSound(); setIsDialogOpen(true)}}
                  className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
                >
                  {language === 'en' ? 'Change Name' : 'تغيير الاسم'}
                </Button>
              </div>
              <div className="flex justify-between">
                <p className="text-xl font-semibold">
                  {language === 'en' ? 'Email:' : 'البريد الإلكتروني:'} {user?.email}
                </p>
                <Button
                  onClick={() =>{playTouchSound(); user?.email && resetPassword(user.email)}}
                  className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
                >
                  {language === 'en' ? 'Reset Password' : 'إعادة تعيين كلمة المرور'}
                </Button>
              </div>
            </div>
            <Separator className="my-4" />
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button
              onClick={() => { playTouchSound(); logOut(); }}
              className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
            >
              {language === 'en' ? 'Sign Out' : 'تسجيل الخروج'}
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {language === 'en' ? 'Change Name' : 'تغيير الاسم'}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Input
                id="name"
                className="col-span-4"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={language === 'en' ? "Enter your new name" : "أدخل اسمك الجديد"}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() =>{playTouchSound(); setIsDialogOpen(false)}}
              variant="outline"
            >
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button
              onClick={() => { playTouchSound(); handleChangeName(); }}
              disabled={!newName}
            >
              {language === 'en' ? 'Save Changes' : 'حفظ التغييرات'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;
