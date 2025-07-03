import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, Clock, PieChart, BarChart } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { GameProvider, useGame } from '@/context/GameContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { playTouchSound } from '@/utils/audioUtils';
import { fetchUserStatistics, saveUserStatistics } from "@/services/statisticsService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import allPuzzles from "@/data/allPuzzles";
import { getUserStats, getAllGameProgress, deleteGameProgress } from "@/services/userProgress";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import  LeaderboardTable  from "@/components/leaderboard";

const defaultStatistics = {
  totalPuzzlesPlayed: 0,
  puzzlesRemaining: 0,
  puzzlesCompleted: 0,
  puzzlesIncomplete: 0,
  maxTimeSpent: 0,
  minTimeSpent: 0,
  completedPuzzleIds: [],
};

const StatisticsPage = () => {
  const navigate = useNavigate();
  const { statistics, language, setStatistics } = useGame();
  const { user, loading } = useAuth();

  // const [stats, setStats] = useState(defaultStatistics);
  // const [loadingStats, setLoadingStats] = useState(false);

  // useEffect(() => {
  //   const getStats = async () => {
  //     if (user) {
  //       setLoadingStats(true);
  //       const userStats = await fetchUserStatistics(user.uid);
  //       setStats(userStats || defaultStatistics);
  //       setLoadingStats(false);
  //     } else {
  //       setStats(defaultStatistics);
  //     }
  //   };
  //   getStats();
  // }, [user]);

  useEffect(() => {
    if (loading) return;

    const getStats = async () => {
      if (user) {
        const userStats = await fetchUserStatistics(user.uid);
        setStatistics({
          ...defaultStatistics,
          ...userStats,
          completedPuzzleIds: Array.isArray(userStats?.completedPuzzleIds) ? userStats.completedPuzzleIds : [],
        });
      }
    };
    getStats();
  }, [user, loading, setStatistics]);

  // Add this line to debug statistics from context
  console.log("GameContext statistics:", statistics);
  console.log("completedPuzzleIds:", statistics.completedPuzzleIds);

  // Format time as mm:ss
  const formatTime = (totalSeconds: number) => {
    if (totalSeconds === 0 || totalSeconds === Number.MAX_SAFE_INTEGER) return '--:--';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Calculate completion percentage
  const completionPercentage = statistics.totalPuzzlesPlayed > 0 
    ? Math.round((statistics.puzzlesCompleted / statistics.totalPuzzlesPlayed) * 100) 
    : 0;
const playedPercentage = allPuzzles.length > 0
  ? Math.round((statistics.totalPuzzlesPlayed / allPuzzles.length) * 100)
  : 0;
  // const allPuzzles = [
  //    ...CoinsData.puzzles.map(p => ({ ...p, category: 'Coins' })),
  //  ...CoinsCData.puzzles.map(p => ({ ...p, category: 'Coins Commemoratives' })),
  //   ...BanknotesData.puzzles.map(p => ({ ...p, category: 'Banknotes' })),
  //   ...BanknotesCData.puzzles.map(p => ({ ...p, category: 'Banknotes Commemoratives' })),
  //    ...MedalsData.puzzles.map(p => ({ ...p, category: 'Medals' })),
  //   ...OthersData.puzzles.map(p => ({ ...p, category: 'Others' })),

  // ];

  const puzzlesByCategory: Record<string, typeof allPuzzles> = {};
  allPuzzles.forEach(puzzle => {
    const cat = puzzle.category || 'Uncategorized';
    if (!puzzlesByCategory[cat]) puzzlesByCategory[cat] = [];
    puzzlesByCategory[cat].push(puzzle);
  });

  const categoryCounts = Object.entries(puzzlesByCategory).map(([category, puzzlesArr]) => ({
    category,
    count: puzzlesArr.length,
  }));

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

  const totalPuzzles = allPuzzles.length;

  // Helper: Get completed puzzle IDs as a Set for fast lookup
  const completedIds = new Set(statistics.completedPuzzleIds || []);
 console.log("Completed IDs:", completedIds);
  // Calculate remaining puzzles per category
  const remainingByCategory = Object.entries(puzzlesByCategory).map(([category, puzzlesArr]) => {
    const remaining = puzzlesArr.filter(p => !completedIds.has(p.id)).length;
    return {
      category,
      remaining,
      total: puzzlesArr.length,
      percent: puzzlesArr.length > 0 ? (remaining / puzzlesArr.length) * 100 : 0,
    };
  });

  return (
    <div 
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition relative"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold"
            onClick={() => { playTouchSound(); navigate('/');}}
          >
            <ArrowLeft size={20} />
            <span>{language === 'en' ? 'Back to Home' : 'العودة إلى الرئيسية'}</span>
          </button>
        </div>
        
        <h1 className="text-3xl font-bold mb-8 text-center">
          {language === 'en' ? 'Your Statistics' : 'إحصائياتك'}
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <StatCard
            icon={<PieChart size={24} className="text-gold" />}
            title={language === 'en' ? 'Puzzles Played' : 'الألغاز التي لعبتها'}
            value={statistics.totalPuzzlesPlayed.toString()}
          />
          <StatCard
            icon={<Award size={24} className="text-gold" />}
            title={language === 'en' ? 'Completed vs. Played Ratio' : 'نسبة المُكتمل إلى المُلعَب'}
            value={`${completionPercentage}%`}
          />
          <StatCard
            icon={<Clock size={24} className="text-gold" />}
            title={language === 'en' ? 'Best Time' : 'أفضل وقت'}
            value={formatTime(statistics.minTimeSpent)}
          />
          <StatCard
            icon={<Clock size={24} className="text-gold" />}
            title={language === 'en' ? 'Longest Time' : 'أطول وقت'}
            value={formatTime(statistics.maxTimeSpent)}
          />
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <BarChart size={24} className="text-primary mr-2" />
            {language === 'en' ? 'Puzzle Completion' : 'إكمال الألغاز'}
          </h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-m mb-2">
                <span className="text-gray-900">
                  {language === 'en' ? 'Completed' : 'مكتمل'}
                </span>
                <span className="text-xl font-m">{completedIds.size}</span>
              </div> 
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-300"
                  style={{ width: `${playedPercentage}%` }}
                ></div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex justify-between items-center text-m mb-1">
                <span className="text-gray-900 ">
                  {language === 'en' ? 'Remaining' : ' المتبقي'}
                </span>
                <span className="text-xl font-medium">
                  {remainingByCategory.reduce((sum, c) => sum + c.remaining, 0)} 
                </span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-300"
                  style={{
                    width: `${totalPuzzles > 0
                      ? (remainingByCategory.reduce((sum, c) => sum + c.remaining, 0) / totalPuzzles) * 100
                      : 0}%`
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-m mb-2">
                <span className="text-gray-900">
                  {language === 'en' ? 'Completion Rate' : 'معدل الإكمال'}
                </span>
                <span className="text-xl font-medium">{`${playedPercentage}%`}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-300"
                  style={{ width: `${playedPercentage}%` }}
                ></div>
              </div>
            </div>
            {/* Total remaining bar */}
            
            {/* <div>
              <div className="flex justify-between text-m mb-2">
                <span className="text-gray-900">
                  {language === 'en' ? 'Remaining' : 'متبقي'}
                </span>
                <span className="text-xl font-medium">{statistics.puzzlesRemaining}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-400"
                  style={{ width: `${statistics.totalPuzzlesPlayed + statistics.puzzlesRemaining > 0 ? (statistics.puzzlesRemaining / (statistics.totalPuzzlesPlayed + statistics.puzzlesRemaining)) * 100 : 0}%` }}
                ></div>
              </div>
            </div> */}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800 mt-8">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <PieChart size={24} className="text-primary mr-2" />
            {language === 'en' ? 'Puzzles Completed by Category' : 'الألغاز المكتملة حسب الفئة'}
          </h2>
          <div className="space-y-4">
            {remainingByCategory.map(({ category, remaining, total, percent }) => (
              <div key={category} className="mb-2">
                <div className="flex justify-between items-center text-m mb-1">
                  <span className="text-gray-900">{category}</span>
                  <span className="text-xl font-medium">{total - remaining} / {total}</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-300"
                    style={{ width: `${100 - percent}%` }}
                  ></div>
                </div>
              </div>
            ))}
            {/* Total remaining bar
            <div className="mt-6">
              <div className="flex justify-between items-center text-m mb-1">
                <span className="text-gray-900 font-semibold">
                  {language === 'en' ? 'Total Remaining' : 'إجمالي المتبقي'}
                </span>
                <span className="text-xl font-medium">
                  {remainingByCategory.reduce((sum, c) => sum + c.remaining, 0)} / {totalPuzzles}
                </span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-300"
                  style={{
                    width: `${totalPuzzles > 0
                      ? (remainingByCategory.reduce((sum, c) => sum + c.remaining, 0) / totalPuzzles) * 100
                      : 0}%`
                  }}
                ></div>
              </div>
            </div> */}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800 mt-8"
          dir={language === "ar" ? "rtl" : "ltr"}>
          <Tabs defaultValue="completed" className="w-full max-w-3xl mx-auto"   dir={language === "ar" ? "rtl" : "ltr"}>
            <TabsList className="grid w-full grid-cols-2 ">
              <TabsTrigger value="saved" className="text-[16px] font-bold " onClick={playTouchSound}>
                {language === 'en' ? 'Saved Games' : 'الألعاب المحفوظة'}
              </TabsTrigger>
              <TabsTrigger value="completed" className="text-[16px] font-bold " onClick={playTouchSound}>
                {language === 'en' ? 'Completed Games' : 'الألعاب المكتملة'}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="saved">
              <Card>
                <CardHeader>
                  <CardTitle>{language === 'en' ? 'Saved Games' : 'الألعاب المحفوظة'}</CardTitle>
                  <CardDescription className="text-[16px]">
                    {language === 'en' ? 'Continue where you left off' : 'تابع من حيث توقفت'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {savedGames.filter(game => !game.completed).length === 0 ? (
                    <p className="text-center py-4 text-gray-500">
                      {language === 'en' ? 'No saved games found' : 'لا توجد ألعاب محفوظة'}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {savedGames
                        .filter(game => !game.completed)
                        .map(game => (
                          <div key={game.id} className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                            <div>
                              <p className="font-medium">
                                {language === 'en'
                                  ? `${game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1)} Puzzle`
                                  : `لغز ${game.difficulty}`}
                              </p>
                              <p className="text-sm text-gray-500">
                                {formatDistanceToNow(new Date(game.date), { addSuffix: true, locale: language === 'ar' ? undefined : undefined })}
                              </p>
                            </div>
                            <div className="flex space-x-2">
                              <Button size="sm" onClick={() => handleContinueGame(game.id)}>
                                {language === 'en' ? 'Continue' : 'متابعة'}
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleDeleteGame(game.id)}>
                                {language === 'en' ? 'Delete' : 'حذف'}
                              </Button>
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
                  <CardTitle>
                    {language === 'en' ? 'Your completed puzzles' : 'ألألغاز المكتملة'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(!statistics.completedPuzzleIds || statistics.completedPuzzleIds.length === 0) ? (
                    <p className="text-center py-4 text-gray-500">
                      {language === 'en' ? 'No completed puzzles found' : 'لا توجد ألغاز مكتملة'}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm border border-gray-200 dark:border-gray-700">
                        <thead>
                          <tr>
                            <th className="text-center py-2 px-3 border-b border-gray-200 dark:border-gray-700 pl-10">
                              {language === 'en' ? 'Name' : 'اسم اللغز '}
                            </th>
                            <th className="text-center py-2 px-3 border-b border-gray-200 dark:border-gray-700">
                              {language === 'en' ? 'Difficulty' : 'الصعوبة'}
                            </th>
                            <th className="text-center py-2 px-3 border-b border-gray-200 dark:border-gray-700">
                              {language === 'en' ? 'Time' : 'الوقت'}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {statistics.completedPuzzleAttempts && Object.keys(statistics.completedPuzzleAttempts).length > 0 ? (
                            Object.entries(statistics.completedPuzzleAttempts || {}).flatMap(([id, difficulties], i) =>
                              Object.entries(difficulties).map(([difficulty, attempts], j) => {
                                const puzzle = allPuzzles.find(p => p.id.toString() === id);
                                const minTime = attempts.reduce((min, curr) => curr.time < min.time ? curr : min, attempts[0]);
                                const rowIndex = i + j;
                                return (
                                  <tr
                                    key={id + difficulty}
                                    className={rowIndex % 2 === 0
                                      ? "bg-white dark:bg-gray-900"
                                      : "bg-gray-100 dark:bg-gray-800"}
                                  >
                                    <td className="py-2 px-3 text-center">{puzzle ? `${puzzle.name} ${puzzle.year}` : '-'}</td>
                                    <td className="py-2 px-3 text-center">{difficulty}</td>
                                    <td className="py-2 px-3 text-center">
                                      {typeof minTime === "number"
                                        ? `${Math.floor(minTime / 60)}m ${minTime % 60}s`
                                        : "-"}
                                    </td>
                                  </tr>
                                );
                              })
                            )
                          ) : (
                            statistics.completedPuzzleIds.map((id, idx) => {
                              const puzzle = allPuzzles.find(p => p.id.toString() === id);
                              const puzzleDifficulty = statistics.completedPuzzleDifficulties?.[id];
                              let minTime: number | undefined = undefined;
                              if (
                                statistics.completedPuzzleAttempts &&
                                statistics.completedPuzzleAttempts[id] &&
                                puzzleDifficulty &&
                                statistics.completedPuzzleAttempts[id][puzzleDifficulty]
                              ) {
                                const attempts = statistics.completedPuzzleAttempts[id][puzzleDifficulty];
                                minTime = attempts.reduce((min, curr) => curr.time < min.time ? curr : min, attempts[0])?.time;
                              }
                              return (
                                <tr
                                  key={id + (puzzleDifficulty || '')}
                                  className={idx % 2 === 0
                                    ? "bg-white dark:bg-gray-900"
                                    : "bg-gray-100 dark:bg-gray-800"}
                                >
                                  <td className="py-2 px-3">{puzzle ? `${puzzle.name} ${puzzle.year}` : '-'}</td>
                                  <td className="py-2 px-3">{puzzleDifficulty ? puzzleDifficulty : '-'}</td>
                                  <td className="py-2 px-3">
                                    {typeof minTime === "number"
                                      ? `${Math.floor(minTime / 60)}m ${minTime % 60}s`
                                      : "-"}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800 mt-8">
          <LeaderboardTable language={language} />
        </div>
      </div>
      {!user && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50 px-2">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6 md:p-8 border border-gray-200 dark:border-gray-800 text-center relative w-full max-w-xs sm:max-w-sm md:max-w-md">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xl"
                onClick={() => { playTouchSound();navigate('/')}}
                aria-label="Close"
              >
                &times;
              </button>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-4">
                {language === 'en'
                  ? 'Please sign in to see your statistics'
                  : 'يرجى تسجيل الدخول لعرض إحصائياتك'}
              </h2>
              <button
                className="mt-4 px-4 py-2 sm:px-6 primary-button w-full sm:w-auto text-sm sm:text-base hover:text-gold hover:bg-black"
                onClick={() => { playTouchSound();navigate('/auth')}}
              >
                {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
}

const StatCard = ({ icon, title, value }: StatCardProps) => (
  <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-800">
    <div className="flex items-center space-x-4">
      <div className="p-2 bg-gray-50 rounded-full ">
        {icon}
      </div>
      <div className="flex items-center justify-between w-full">
        <h3 className="text-m font-medium font text-gray-900 dark:text-gray-900">{title}</h3>
        <div className="text-xl font-m">{value}</div>
      </div>
    </div>
  </div>
);

const Statistics = () => {
  return (
    
      <StatisticsPage />
    
  );
};

export default Statistics;
