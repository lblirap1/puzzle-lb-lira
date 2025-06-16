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
import { GameProvider, useGame } from '@/context/GameContext';
import Navbar from '@/components/Navbar';
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { updateProfile } from "firebase/auth";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";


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
    <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      <Navbar />
      <CardContent><div >
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold"
            onClick={() => navigate('/settings')}
          >
            <ArrowLeft size={20} />
            <span>{language === 'en' ? 'Back to Settings' : 'العودة إلى الإعدادات'}</span>
          </button>
        </div></CardContent>
      {/* Profile content always rendered */}
      <Card className="w-full max-w-3xl mx-auto mb-8 flex flex-col justify-center">
        
        <CardContent className=" ">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your game profile</CardDescription>
        </CardHeader>
        <CardContent>
          <div className=" space-y-8 ">
        <div className="flex  justify-between">
          <p className="text-xl font-semibold ">
            Name: {userName || "Not set"}
          </p>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black">
            Change Name
          </Button>
        </div>
        <div className="flex  justify-between ">
          
          <p className="text-xl font-semibold ">
            Email: {user?.email}
          </p>
          <Button
              onClick={() => user?.email && resetPassword(user.email)}
              className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black">
            Reset Password
          </Button>
        </div>
      
            </div>
           
         
          <Separator className="my-4" />
        
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button 
             onClick={logOut}
             className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black">
             Sign Out
          </Button>
        </CardFooter>
        </CardContent>
      </Card>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
  {/* <DialogTrigger asChild>
    <Button className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black">
      Change Name
    </Button>
  </DialogTrigger> */}
  <DialogContent className="sm:max-w-[425px]">
    <DialogHeader>
      <DialogTitle>Change Name</DialogTitle>
    </DialogHeader>
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Input
          id="name"
          className="col-span-4"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Enter your new name"
        />
      </div>
    </div>
    <DialogFooter>
      <Button 
        onClick={() => setIsDialogOpen(false)} 
        variant="outline"
      >
        Cancel
      </Button>
      <Button 
        onClick={handleChangeName}
        disabled={!newName}
      >
        Save Changes
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
    </div>
  );
};

export default Profile;
