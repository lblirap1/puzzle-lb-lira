import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Play, RotateCcw, ArrowLeft, Check } from 'lucide-react';
import Navbar from '@/components/Navbar';
import PuzzleGrid from '@/components/PuzzleGrid';
import DifficultySelector from '@/components/DifficultySelector';
import Timer from '@/components/Timer';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { GameProvider, useGame, PuzzleInfo } from '@/context/GameContext';
import Confetti from '@/components/Confetti';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { playTouchSound } from '@/utils/audioUtils';
// import showHintPiece from '@/components/PuzzleGrid';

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

const GamePage = () => {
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
    language
  } = useGame();
  
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  
  useEffect(() => {
    if (!puzzleFromNav) {
      console.log("Loading placeholder puzzle");
      loadPuzzle(placeholderPuzzle);
    } else {
      console.log("Current puzzle already loaded:", puzzleFromNav.name);
      loadPuzzle(puzzleFromNav);
    }
  }, [puzzleFromNav]);
  
  useEffect(() => {
    if (gameCompleted) {
      console.log("Game completed, showing dialog soon");
      const timer = setTimeout(() => {
        setShowCompletionDialog(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameCompleted]);
  
  const handleStartGame = () => {
    console.log("Starting game, shuffling puzzle");
    playTouchSound();
    shufflePuzzle();
  };
  
  const handleResetGame = () => {
    console.log("Resetting game");
    playTouchSound();
    resetGame();
  };
  
  const handleNextPuzzle = () => {
    setShowCompletionDialog(false);
    navigate('/');
  };

  useEffect(() => {
    console.log("Game state:", { 
      currentPuzzle: currentPuzzle?.name, 
      gameActive, 
      gameCompleted, 
      difficulty,
      puzzlePiecesExist: !!currentPuzzle
    });
  }, [currentPuzzle, gameActive, gameCompleted, difficulty]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition">
      
     {!gameActive && !gameCompleted && ( <Navbar /> )}
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* <div className="flex items-center justify-between mb-8">
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={20} />
            <span>{language === 'en' ? 'Back to Home' : 'العودة إلى الرئيسية'}</span>
          </button>
          
          {gameActive && <Timer className="animate-fade-in" />}
        </div> */}
        
        {/* Show puzzle info only when game is not active */}
        {!gameActive && !gameCompleted && (
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">
              {currentPuzzle?.name} ({currentPuzzle?.year})
            </h1>
          </div>
        )}
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Make the puzzle grid full width when the game is active */}
          <div className={gameActive ? "w-full" : "lg:w-2/3"}>
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800">
              <AspectRatio ratio={1 / 1}>
                {currentPuzzle && (
                  <PuzzleGrid size={difficulty} />
                )}
              </AspectRatio>
            </div>
            
        <div className="mt-6 flex justify-center gap-4">
          {gameActive && !gameCompleted && (
            <>
      <Button 
        variant="outline"
        className="flex items-center space-x-2"
        onClick={handleResetGame}
      >
        <RotateCcw size={18} />
        <span>{language === 'en' ? 'Reset Puzzle' : 'إعادة ضبط اللغز'}</span>
      </Button>

      {/* <Button
        variant="outline"
        className="flex items-center space-x-2"
        onClick={showHintPiece}
      >
        <span role="img" aria-label="Hint">💡</span>
        <span>{language === 'en' ? 'Show Hint' : 'إظهار تلميح'}</span>
      </Button> */}
    </>
          )}
        </div>
          </div>
          
          {/* Only show difficulty selector and currency details when game is not active */}
          {!gameActive && !gameCompleted && (
            <div className="lg:w-1/3 space-y-6">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
               <DifficultySelector /> 
               </div>
               
                <div className='flex justify-center'>
                  <Button 
                  variant="default"
                  className="flex items-center space-x-2 bg-primary hover:bg-white hover:text-black hover:font-heavy"
                  onClick={handleStartGame}
                >
                  <Play size={18} fill='#ffd700' stroke='#ffd700'/>
                  <span>{language === 'en' ? 'Start Puzzle' : 'ابدأ اللغز'}</span>
                </Button>
              </div>
              
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800 ">
                <h3 className="text-xl font-semibold mb-4 text-center">
                  {language === 'en' ? 'Currency Details' : 'تفاصيل العملة'}
                </h3>
                
                <div className="space-y-3 text-sm">
                  {currentPuzzle?.material && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Material' : 'المادة'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.material}</span>
                    </div>
                  )}
                    {currentPuzzle?.diameter && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Diameter' : 'القطر'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.diameter}</span>
                    </div>
                  )}
                  {currentPuzzle?.dimensions && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Dimensions' : 'الأبعاد'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.dimensions}</span>
                    </div>
                  )}
                  
                  {currentPuzzle?.weight && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Weight' : 'الوزن'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.weight}</span>
                    </div>
                  )}
                  {currentPuzzle?.description && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Description' : 'الوصف'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.description}</span>
                    </div>
                  )}
                  {currentPuzzle?.shape && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Shape' : 'الشكل'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.shape}</span>
                    </div>
                  )}
                   {currentPuzzle?.composition && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        {language === 'en' ? 'Composition' : ' التكوين'}:
                      </span>
                      <span className="font-medium">{currentPuzzle.composition}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* <Dialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">
              {language === 'en' ? 'Puzzle Completed!' : 'اكتمل اللغز!'}
            </DialogTitle>
            <DialogDescription className="text-center">
              {language === 'en' 
                ? 'Congratulations on completing this puzzle!' 
                : 'تهانينا على إكمال هذا اللغز!'}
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
              {language === 'en' ? 'Continue' : 'استمر'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog> */}
    </div>
  );
};

const Game = () => {
  return (
      <GamePage />
  );
};

export default Game;
