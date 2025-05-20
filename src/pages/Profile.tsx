import React from "react";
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

const Profile = () => {
  const { user, signInWithGoogle, logOut } = useAuth();
  const navigate = useNavigate();
  const { language } = useGame();

  if (!user) {
    return (
      <div className="container mx-auto my-8 px-4 ">
        <Card className="w-full max-w-md mx-auto flex flex-col items-center justify-center">
              
            <CardHeader className="w-full flex items-center justify-between text-center">
            <Button
              variant="ghost"
              size="icon"
              className="self-start"
              onClick={() => navigate('/settings')}
              aria-label="Close"
            >
              <ArrowLeft size={20} />
            </Button>
            <div className="flex-1">
              <CardTitle>Sign In</CardTitle>
              <CardDescription>Sign in to save your game progress</CardDescription>
            </div>
            </CardHeader>
          <CardContent className="w-full flex items-center justify-center">
            <Button onClick={signInWithGoogle} className="w-full max-w-xs hover:text-gold hover:bg-black">
              Sign In with Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const stats = getUserStats();
  const savedGames = getAllGameProgress();
  
  const handleContinueGame = (gameId: string) => {
    navigate(`/game?id=${gameId}`);
  };
  
  const handleDeleteGame = (gameId: string) => {
    if (window.confirm("Are you sure you want to delete this saved game?")) {
      deleteGameProgress(gameId);
      navigate(0);
    }
  };
  
  return (
    <div className="container mx-auto my-8 px-4">
      
      <Card className="w-full max-w-3xl mx-auto mb-8 flex flex-col">
        <CardContent><div >
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold"
            onClick={() => navigate('/settings')}
          >
            <ArrowLeft size={20} />
            <span>{language === 'en' ? 'Back to Settings' : 'العودة إلى الإعدادات'}</span>
          </button>
        </div></CardContent>
        <CardContent className="w-full max-w-3xl mx-auto mb-8 flex flex-col items-center justify-center">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your game profile and progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            {/* {user.photoURL && (
              <img 
                src={user.photoURL} 
                alt={user.displayName || "User"} 
                className="w-16 h-16 rounded-full"
              />
            )} */}
            <div>
                <h2 className="text-2xl font-bold">
                  {user.displayName
                  ? user.displayName
                    .split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')
                  : ""}
                </h2>
              <p className="text-gray-500">{user.email}</p>
            </div>
          </div>
          
          <Separator className="my-4" />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold">{stats.totalGames}</p>
              <p className="text-sm">Total Games</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold">{stats.completedGames}</p>
              <p className="text-sm">Completed</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold">{stats.bestTime ? `${Math.floor(stats.bestTime / 60)}m ${stats.bestTime % 60}s` : "-"}</p>
              <p className="text-sm">Best Time</p>
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-center">
              <p className="text-2xl font-bold">{(stats.byDifficulty.medium + stats.byDifficulty.hard * 2)}</p>
              <p className="text-sm">Score</p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="outline" onClick={logOut}>Sign Out</Button>
        </CardFooter>
        </CardContent>
      </Card>
      
      <Tabs defaultValue="saved" className="w-full max-w-3xl mx-auto">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="saved">Saved Games</TabsTrigger>
          <TabsTrigger value="completed">Completed Games</TabsTrigger>
        </TabsList>
        
        <TabsContent value="saved">
          <Card>
            <CardHeader>
              <CardTitle>Saved Games</CardTitle>
              <CardDescription>Continue where you left off</CardDescription>
            </CardHeader>
            <CardContent>
              {savedGames.filter(game => !game.completed).length === 0 ? (
                <p className="text-center py-4 text-gray-500">No saved games found</p>
              ) : (
                <div className="space-y-4">
                  {savedGames
                    .filter(game => !game.completed)
                    .map(game => (
                      <div key={game.id} className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-medium">{game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1)} Puzzle</p>
                          <p className="text-sm text-gray-500">{formatDistanceToNow(new Date(game.date), { addSuffix: true })}</p>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={() => handleContinueGame(game.id)}>Continue</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteGame(game.id)}>Delete</Button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="completed">
          <Card>
            <CardHeader>
              <CardTitle>Completed Games</CardTitle>
              <CardDescription>Your puzzle achievements</CardDescription>
            </CardHeader>
            <CardContent>
              {savedGames.filter(game => game.completed).length === 0 ? (
                <p className="text-center py-4 text-gray-500">No completed games found</p>
              ) : (
                <div className="space-y-4">
                  {savedGames
                    .filter(game => game.completed)
                    .map(game => (
                      <div key={game.id} className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-medium">{game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1)} Puzzle</p>
                          <p className="text-sm text-gray-500">{formatDistanceToNow(new Date(game.date), { addSuffix: true })}</p>
                        </div>
                        <div>
                          <p className="font-medium">{Math.floor(game.time / 60)}m {game.time % 60}s</p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;
