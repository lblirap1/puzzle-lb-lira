import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Play, RotateCcw, ArrowLeft, Check, Lightbulb } from 'lucide-react';
import Navbar from '@/components/Navbar';
import PuzzleGrid from '@/components/PuzzleGrid';
import DifficultySelector from '@/components/DifficultySelector';
import Timer from '@/components/Timer';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useGame, PuzzleInfo } from '@/context/GameContext';
import Confetti from '@/components/Confetti';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { playTouchSound } from '@/utils/audioUtils';
import { useAuth } from "@/context/AuthContext";
import { fetchUserStatistics, saveUserStatistics } from "@/services/statisticsService";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {clientDB as db} from '@/config/firebase.client';
import { solvePuzzle } from '@/utils/slidePuzzleSolver'; // import the solver
import withTranslation from '@/hoc/withTranslation';

const placeholderPuzzle: PuzzleInfo = {
  id: '1',
  name: '1000 Lira',
  year: '1992',
  description: 'Lebanese 1000 Lira banknote featuring local landmarks.',
  weight: '0.8g',
  dimensions: '140 x 70 mm',
  material: 'Cotton fiber paper',
  imageUrl: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=800&h=800',
};

const GamePage = ({ t }: { t: (key: string) => string }) => {
  const location = useLocation();
  const puzzleFromNav = location.state?.puzzle;

  const navigate = useNavigate();
  const { 
    currentPuzzle, 
    loadPuzzle, 
    difficulty, 
    gameActive, 
    gameCompleted, 
    shufflePuzzle, 
    resetGame,
    language,
    statistics,
    setStatistics,
    timeElapsed,
    puzzlePieces,
    setPuzzlePieces,
    setDifficulty,
    setTimeElapsed,
  } = useGame();
  const { user } = useAuth();
  
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const puzzleGridRef = useRef<{ aiHelp: () => void }>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Utility function to update user statistics in Firestore and context
  const updateUserStatistics = async (extraUpdates = {}) => {
    if (!user) return;
    const currentStats = await fetchUserStatistics(user.uid);

    // Calculate new min/max time
    const newTime = typeof timeElapsed === "number" ? timeElapsed : 0;
    const prevMax = currentStats?.maxTimeSpent || 0;
    const prevMin = currentStats?.minTimeSpent ?? Number.MAX_SAFE_INTEGER;

    // --- ADD THIS BLOCK ---
    let completedIds = currentStats?.completedPuzzleIds || [];
    const puzzleId = currentPuzzle?.id?.toString();
    if (puzzleId && !completedIds.includes(puzzleId)) {
      completedIds = [...completedIds, puzzleId];
    }
    // ----------------------

    const updatedStats = {
      ...currentStats,
      totalPuzzlesPlayed: (currentStats?.totalPuzzlesPlayed || 0) + 1,
      lastPuzzleId: currentPuzzle?.id,
      difficulty,
      completedAt: new Date().toISOString(),
      maxTimeSpent: Math.max(prevMax, newTime),
      minTimeSpent:
        (prevMin === 0 || prevMin === Number.MAX_SAFE_INTEGER)
          ? (newTime > 0 ? newTime : prevMin)
          : (newTime > 0 ? Math.min(prevMin, newTime) : prevMin),
      completedPuzzleIds: completedIds, // <-- ADD THIS LINE
      ...extraUpdates,
    };

    await saveUserStatistics(user.uid, updatedStats);
    setStatistics(updatedStats);
  };

  // Remove a saved incomplete puzzle after completion
  const removeIncompletePuzzle = async (puzzleId) => {
    if (!user || !puzzleId) return;
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    const puzzles = userSnap.exists() ? userSnap.data().incompletePuzzles || {} : {};
    delete puzzles[puzzleId];
    await setDoc(userRef, { incompletePuzzles: puzzles }, { merge: true });
  };

  // Update stats when game is completed
  useEffect(() => {
    if (gameCompleted && user) {
      updateUserStatistics({
        puzzlesCompleted: (statistics?.puzzlesCompleted || 0) + 1,
      });
      // Remove the incomplete puzzle from Firestore when completed
      removeIncompletePuzzle(currentPuzzle?.id);
    }
    // eslint-disable-next-line
  }, [gameCompleted, user]);

  // Load puzzle on mount or when puzzleFromNav changes
  useEffect(() => {
    if (puzzleFromNav) {
      loadPuzzle(puzzleFromNav);
    }
    // eslint-disable-next-line
  }, [puzzleFromNav]);

  // Start game handler (shuffle)
  const handleStartGame = () => {
    playTouchSound();
    shufflePuzzle();
  };

  // Reset game handler
  const handleResetGame = () => {
    playTouchSound();
    resetGame();
    updateUserStatistics();
  };

  const handleNextPuzzle = () => {
    setShowCompletionDialog(false);
    navigate('/');
  };

  // Show alert when user clicks close
  const handleClose = () => {
    navigate('/');
  };


  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition">
      {!gameActive && !gameCompleted && <Navbar />}
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {!gameActive && !gameCompleted && (
          <div className="text-center mb-8">
           <h1 className="text-3xl font-bold mb-2">
  {language === 'ar'
    ? (currentPuzzle?.arName || currentPuzzle?.name)
    : currentPuzzle?.name}
  {" "}
  (
  {language === 'ar'
    ? (currentPuzzle?.arYear || currentPuzzle?.year)
    : currentPuzzle?.year}
  )
</h1>
          </div>
        )}
        <div className="flex flex-col lg:flex-row gap-8">
          <div className={gameActive ? "w-full" : "lg:w-2/3"}>
          <div className="mt-6 flex justify-center gap-4">
              {gameActive && !gameCompleted && (
                <>
                
                    <div className="flex justify-start ">
                      <button
                        className="flex align-item-center text-primary hover:font-bold"
                        onClick={() => { playTouchSound(); navigate('/') }}
                      >
                        <ArrowLeft size={20} />
                        <span>{t('back')}</span>
                      </button>
                    
                  </div>
                  
                </>
              )}
              
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800">
              <AspectRatio ratio={1 / 1}>
                {currentPuzzle && (
                  <PuzzleGrid ref={puzzleGridRef} size={difficulty} />
                )}
              </AspectRatio>
            </div>
            <div className="mt-6 flex justify-center gap-4">
              {gameActive && !gameCompleted && (
                <>
               
                  <Button 
                    variant="outline"
                    className="rounded-full bg-white/50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800"
                   onClick={() => { playTouchSound(); handleResetGame(); }}
                              >
                              <RotateCcw size={18} color="#ffd700" />
                    <span>{t('resetPuzzle')}</span>
                  </Button>
                  {gameActive && <Timer className="animate-fade-in" />}
                  <Button
                    size="icon"
                    variant="outline"
                    className="rounded-full bg-white/50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800"
                    onClick={() => { playTouchSound();puzzleGridRef.current?.aiHelp()}}
                    title={t('aiHelp')}
                  >
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                  </Button>
                </>
              )}
              
            </div>
             {/* Show the actual puzzle image */}
             <div className="mt-6 flex justify-center gap-4">
             {gameActive && !gameCompleted && (
                <>
  {currentPuzzle?.imageUrl && (
    <div className="flex justify-center mb-4">
      <img
        src={currentPuzzle.imageUrl}
        alt={currentPuzzle.name}
        className="rounded-lg shadow-md max-h-64 object-contain"
      />
    </div>
  )}</>)}</div>
          </div>
          {!gameActive && !gameCompleted && (
            <div className="lg:w-1/3 space-y-6">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
                <DifficultySelector /> 
              </div>
              <div className='flex justify-center'>
                <Button 
                  variant="default"
                  className="flex items-center space-x-2 bg-primary hover:bg-white hover:text-black hover:font-heavy"
                  onClick={() => { playTouchSound(); handleStartGame(); }}
                >
                  <Play size={18} fill='#ffd700' stroke='#ffd700'/>
                  <span>{t('startPuzzle')}</span>
                </Button>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800 " dir={language === 'ar' ? 'rtl' : 'ltr'}>
                <h3 className="text-xl font-semibold mb-4 text-center">
                  {t('currencyDetails')}
                </h3>
                <div className="space-y-3 text-sm">
                  {currentPuzzle?.material && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('material')}:
                      </span>
                      <span className="font-medium">
                        {language === 'ar'
                          ? currentPuzzle.arMaterial || currentPuzzle.material
                          : currentPuzzle.material}
                      </span>
                    </div>
                  )}
                  {currentPuzzle?.diameter && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('diameter')}:
                      </span>
                      <span className="font-medium">
                        {language === 'ar'
                          ? currentPuzzle.arDiameter || currentPuzzle.diameter
                          : currentPuzzle.diameter}
                      </span>
                    </div>
                  )}
                  {currentPuzzle?.dimensions && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('dimensions')}:
                      </span>
                      <span className="font-medium">
                        {language === 'ar'
                          ? currentPuzzle.arDimensions || currentPuzzle.dimensions
                          : currentPuzzle.dimensions}
                      </span>
                    </div>
                  )}
                  {currentPuzzle?.weight && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('weight')}:
                      </span>
                      <span className="font-medium">
                        {language === 'ar'
                          ? currentPuzzle.arWeight || currentPuzzle.weight
                          : currentPuzzle.weight}
                      </span>
                    </div>
                  )}
                  {currentPuzzle?.description && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('description')}:
                      </span>
                      <span className="font-medium" >
                        {language === 'ar'
                          ? currentPuzzle.arDescription || currentPuzzle.description
                          : currentPuzzle.description}
                      </span>
                    </div>
                  )}
                  {currentPuzzle?.shape && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('shape')}:
                      </span>
                      <span className="font-medium">
                        {language === 'ar'
                          ? currentPuzzle.arShape || currentPuzzle.shape
                          : currentPuzzle.shape}
                      </span>
                    </div>
                  )}
                  {currentPuzzle?.composition && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {t('composition')}:
                      </span>
                      <span className="font-medium">
                        {language === 'ar'
                          ? currentPuzzle.arComposition || currentPuzzle.composition
                          : currentPuzzle.composition}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Completion Dialog (optional) */}
      {/* <Dialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">
              {t('puzzleCompleted')}
            </DialogTitle>
            <DialogDescription className="text-center">
              {t('congratulations')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex items-center justify-center py-6">
            <div className="bg-gold/20 rounded-full p-6">
              <Check size={48} className="text-gold" />
            </div>
          </div>
          
          {showCompletionDialog && <Confetti duration={3000} />}
          
          <DialogFooter className="sm:justify-center">
            <Button className="gold-button" onClick={handleNextPuzzle}>
              {t('continue')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog> */}
    </div>
  );
};

export default withTranslation(GamePage);
