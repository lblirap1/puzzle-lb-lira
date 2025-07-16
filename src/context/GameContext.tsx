import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from '@/components/ui/use-toast';
import { playTouchSound, toggleBackgroundMusic,setSoundEnabled } from '@/utils/audioUtils';
import { saveUserStatistics } from "@/services/statisticsService"; // adjust path as needed
import { useAuth } from '@/context/AuthContext'; // or wherever your auth context is
import allPuzzles from '@/data/allPuzzles';
import difficultyLevels, { getDifficultyLabel } from '@/components/DifficultySelector';

// Types
export type PuzzlePiece = {
  id: number;
  currentPosition: number;
  originalPosition: number;
 imgUrl: string | null;
}

export type PuzzleInfo = {
  id: string;
  name: string;
  arName?: string;
  year: string;
  arYear?: string;
  description?: string;
  arDescription?: string;
  weight?: string;
  arWeight?: string;
  dimensions?: string;
  arDimensions?: string;
  shape?: string;
  arShape?: string;
  composition?: string;
  arComposition?: string;
  material?: string;
  arMaterial?: string;
  diameter?: string;
  arDiameter?: string;
  imageUrl: string;
}

export type GameStatistics = {
  totalPuzzlesPlayed: number;
  puzzlesRemaining: number;
  puzzlesCompleted: number;
  puzzlesIncomplete: number;
  maxTimeSpent: number; // in seconds
  minTimeSpent: number; // in seconds
  completedPuzzleIds: string[]; // IDs of completed puzzles
  completedPuzzles: { id: string; difficulty: string; time: number }[]; // <-- Add this line
   completedPuzzleTimes: { [id: string]: number }; // <-- Add this line
   completedPuzzleDifficulties: { [id: string]: string };
   completedPuzzleAttempts: {
    [id: string]: {
      [difficulty: string]:  {
        time: number;
        playerName: string;
      }[];
    }
  };
   playerName: string;
}

type GameContextType = {
  currentPuzzle: PuzzleInfo | null;
  puzzlePieces: PuzzlePiece[];
  gameActive: boolean;
  difficulty: number;
  timeElapsed: number;
  gameCompleted: boolean;
  statistics: GameStatistics;
  soundEnabled: boolean;
  musicEnabled: boolean;
  language: 'en' | 'ar';
  loadPuzzle: (puzzle: PuzzleInfo) => void;
  setDifficulty: (level: number) => void;
  shufflePuzzle: () => void;
  movePiece: (pieceId: number) => void;
  resetGame: () => void;
  setGameCompleted: (completed: boolean) => void;
  setStatistics: (stats: GameStatistics) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  setLanguage: (lang: 'en' | 'ar') => void;
  setPuzzlePieces: React.Dispatch<React.SetStateAction<PuzzlePiece[]>>;
  setTimeElapsed: React.Dispatch<React.SetStateAction<number>>;
};

const defaultStatistics: GameStatistics = {
  totalPuzzlesPlayed: 0,
  puzzlesRemaining: 0,
  puzzlesCompleted: 0,
  puzzlesIncomplete: 0,
  maxTimeSpent: 0,
  minTimeSpent: Number.MAX_SAFE_INTEGER,
  completedPuzzleIds: [], 
  completedPuzzles: [], // Initialize with an empty array,
  completedPuzzleTimes: {}, // <-- Add this line
  completedPuzzleDifficulties: {}, // <-- Add this line
  completedPuzzleAttempts: {},
  playerName: '', // Add player name field
  
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth(); // Make sure user is available

  const [currentPuzzle, setCurrentPuzzle] = useState<PuzzleInfo>();
  const [puzzlePieces, setPuzzlePieces] = useState<PuzzlePiece[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [difficulty, setDifficultyState] = useState<number>(3); // Default to 3x3 grid
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);
  const [statistics, setStatistics] = useState<GameStatistics>(() => {
    const savedStats = localStorage.getItem('gameStatistics');
    return savedStats ? JSON.parse(savedStats) : defaultStatistics;
  });
  const [soundEnabled, setSoundEnabledState] = useState(() => {
    const savedSetting = localStorage.getItem('soundEnabled');
    return savedSetting ? JSON.parse(savedSetting) : true;
  });
  const [musicEnabled, setMusicEnabled] = useState(() => {
    const savedSetting = localStorage.getItem('musicEnabled');
    return savedSetting ? JSON.parse(savedSetting) : true;
  });
  const [language, setLanguageState] = useState<'en' | 'ar'>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage as 'en' | 'ar') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('soundEnabled', JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('musicEnabled', JSON.stringify(musicEnabled));
    toggleBackgroundMusic(musicEnabled);
  }, [musicEnabled]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('gameStatistics', JSON.stringify(statistics));
  }, [statistics]);

  useEffect(() => {
    if (gameActive && !gameCompleted) {
      const interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameActive, gameCompleted]);

  // useEffect(() => {
  //   if (gameCompleted && currentPuzzle) {
  //     updateStatistics();
  //   }
  // }, [gameCompleted]);

  const updateStatistics = () => {
    setStatistics(prev => {
      // Add the current puzzle ID to completedPuzzleIds
      let completedIds = prev.completedPuzzleIds || [];
      if (currentPuzzle && !completedIds.includes(currentPuzzle.id)) {
        completedIds = [...completedIds, currentPuzzle.id];
      }
      const newStats = {
        ...prev,
        totalPuzzlesPlayed: prev.totalPuzzlesPlayed + 1,
        puzzlesCompleted: prev.puzzlesCompleted + 1,
       puzzlesRemaining: allPuzzles.length - completedIds.length,
        puzzlesIncomplete: prev.puzzlesIncomplete,
        maxTimeSpent: Math.max(prev.maxTimeSpent, timeElapsed),
        minTimeSpent: timeElapsed < prev.minTimeSpent ? timeElapsed : prev.minTimeSpent,
        completedPuzzleIds: completedIds, // <-- update here
      };
      console.log('Updated statistics:', newStats);
      return newStats;
    });
  };

  const loadPuzzle = (puzzle: PuzzleInfo) => {
    setCurrentPuzzle(puzzle);
    setGameActive(false);
    setGameCompleted(false);
    setTimeElapsed(0);
    setDifficultyState(9); // Always reset to 3x3 when loading a new puzzle
    generatePuzzlePieces(puzzle, 9);
    
  };

  const setDifficulty = (level: number) => {
    setDifficultyState(level);
    if (currentPuzzle) {
      generatePuzzlePieces(currentPuzzle, level);
    }
  };

 const generatePuzzlePieces = (puzzle: PuzzleInfo, difficultyLevel: number) => {
  const totalPieces = difficultyLevel ;
  const pieces: PuzzlePiece[] = [];
  for (let i = 0; i < totalPieces; i++) {
    pieces.push({
      id: i,
      currentPosition: i,
      originalPosition: i,
      imgUrl: i === totalPieces - 1 ? null : puzzle.imageUrl, // last piece is blank
    });
  }
  setPuzzlePieces(pieces);
};

  const shufflePuzzle = () => {
    console.log("Shuffling puzzle pieces");
    const pieces = [...puzzlePieces];
    const totalPieces = pieces.length;
    const gridSize = Math.sqrt(totalPieces);
    
    // Create a new array with shuffled positions
    const shuffledPositions = Array.from({ length: totalPieces }, (_, i) => i);
    
    // Fisher-Yates shuffle algorithm for positions
    for (let i = shuffledPositions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledPositions[i], shuffledPositions[j]] = [shuffledPositions[j], shuffledPositions[i]];
    }
    
    // Check if the puzzle is solvable
    // For a sliding puzzle to be solvable:
    // 1. If the grid width is odd, the number of inversions must be even
    // 2. If the grid width is even, the number of inversions + row of blank must be odd
    
    // Find the blank position in the shuffled array
    const blankIndex = pieces.findIndex(p => p.id === totalPieces - 1);
    const blankShuffledPosition = shuffledPositions[blankIndex];
    
    // Calculate inversions in the shuffled array (excluding the blank)
    let inversions = 0;
    for (let i = 0; i < totalPieces - 1; i++) {
      const pieceId1 = pieces.findIndex(p => p.currentPosition === shuffledPositions[i]);
      if (pieceId1 === totalPieces - 1) continue; // Skip blank
      
      for (let j = i + 1; j < totalPieces; j++) {
        const pieceId2 = pieces.findIndex(p => p.currentPosition === shuffledPositions[j]);
        if (pieceId2 === totalPieces - 1) continue; // Skip blank
        
        if (pieceId1 > pieceId2) {
          inversions++;
        }
      }
    }
    
    // Determine if puzzle is solvable
    const blankRow = Math.floor(blankShuffledPosition / gridSize);
    const isSolvable = (gridSize % 2 === 1) ? 
      (inversions % 2 === 0) : 
      ((inversions + blankRow) % 2 === 1);
    
    // If not solvable, swap two non-blank pieces to make it solvable
    if (!isSolvable && totalPieces > 2) {
      // Find two non-blank positions to swap
      let pos1 = 0;
      let pos2 = 1;
      
      // Make sure neither position is the blank
      if (shuffledPositions[pos1] === blankShuffledPosition) pos1 = 2;
      if (shuffledPositions[pos2] === blankShuffledPosition) pos2 = 2;
      
      // Swap them
      [shuffledPositions[pos1], shuffledPositions[pos2]] = 
      [shuffledPositions[pos2], shuffledPositions[pos1]];
    }
    
    // Apply shuffled positions to pieces
    const newPieces = pieces.map((piece, index) => ({
      ...piece,
      currentPosition: shuffledPositions[index]
    }));
    
    console.log("Shuffled pieces:", newPieces.map(p => `id:${p.id}, curr:${p.currentPosition}, orig:${p.originalPosition}`));
    
    setPuzzlePieces(newPieces);
    setGameActive(true);
    setGameCompleted(false);
    setTimeElapsed(0);
    
    setStatistics(prev => ({
      ...prev,
      totalPuzzlesPlayed: prev.totalPuzzlesPlayed + 1,
    }));
  };

  const movePiece = (pieceId: number) => {
    console.log("MovePiece called with piece ID:", pieceId);
    if (!gameActive || gameCompleted) {
      console.log("Game not active or already completed");
      return;
    }

    // Find the piece with the given ID
    const pieceIndex = puzzlePieces.findIndex(p => p.id === pieceId);
    if (pieceIndex === -1) {
      console.error("Piece not found:", pieceId);
      return;
    }
    
    // Find the blank piece (the last piece by ID)
    const blankPieceIndex = puzzlePieces.findIndex(p => p.id === puzzlePieces.length - 1);
    if (blankPieceIndex === -1) {
      console.error("Blank piece not found");
      return;
    }
    
    const piece = puzzlePieces[pieceIndex];
    const blankPiece = puzzlePieces[blankPieceIndex];
    const gridSize = Math.sqrt(puzzlePieces.length);
    
    console.log("Piece position:", piece.currentPosition, "Blank position:", blankPiece.currentPosition);
    
    // Check if the piece is adjacent to the blank
    const isAdjacent = (
      // Same row, adjacent column
      (Math.floor(piece.currentPosition / gridSize) === Math.floor(blankPiece.currentPosition / gridSize) && 
       Math.abs(piece.currentPosition - blankPiece.currentPosition) === 1) ||
      // Same column, adjacent row
      (piece.currentPosition % gridSize === blankPiece.currentPosition % gridSize && 
       Math.abs(piece.currentPosition - blankPiece.currentPosition) === gridSize)
    );
    
    console.log("Is adjacent:", isAdjacent);
    
    if (isAdjacent) {
      // playTouchSound();
      const newPieces = [...puzzlePieces];
      
      // Store current positions
      const piecePosition = piece.currentPosition;
      const blankPosition = blankPiece.currentPosition;
      
      // Swap the current positions
      newPieces[pieceIndex].currentPosition = blankPosition;
      newPieces[blankPieceIndex].currentPosition = piecePosition;
      
      console.log("After swap - Piece position:", newPieces[pieceIndex].currentPosition, 
                "Blank position:", newPieces[blankPieceIndex].currentPosition);
      
      setPuzzlePieces(newPieces);
      
      // Check if puzzle is completed after the move
      checkPuzzleCompletion(newPieces);
    } else {
      console.log("Piece is not adjacent to blank space");
    }
  };

  const checkPuzzleCompletion = (pieces = puzzlePieces) => {
    const isSolved = pieces.every(piece => piece.currentPosition === piece.originalPosition);
    if (isSolved) {
      setGameCompleted(true);
      setGameActive(false);
      toast({
        title: language === 'en' ? "Puzzle Complete!" : "اكتمل اللغز!",
        description: language === 'en' 
          ? "Congratulations! You've solved the puzzle." 
          : "تهانينا! لقد حللت اللغز.",
      });

      // Update local statistics and Firestore in one place
      setStatistics(prevStats => {
        let completedIds = prevStats.completedPuzzleIds || [];
        let completedTimes = { ...prevStats.completedPuzzleTimes };
let completedDifficulties = { ...prevStats.completedPuzzleDifficulties };
 let completedPuzzleAttempts = { ...prevStats.completedPuzzleAttempts };

  const puzzleId = currentPuzzle?.id?.toString();
  const difficultyLabel = getDifficultyLabel(difficulty, language);

  if (puzzleId) {
    if (!completedIds.includes(puzzleId)) {
      completedIds = [...completedIds, puzzleId];
    }
    completedTimes[puzzleId] = timeElapsed;
    completedDifficulties[puzzleId] = getDifficultyLabel(difficulty, language); // Use label from selector

    // Save all attempts
    if (!completedPuzzleAttempts[puzzleId]) completedPuzzleAttempts[puzzleId] = {};
    if (!completedPuzzleAttempts[puzzleId][difficultyLabel]) completedPuzzleAttempts[puzzleId][difficultyLabel] = [];
    completedPuzzleAttempts[puzzleId][difficultyLabel].push({
      time: timeElapsed,
      playerName: user?.displayName || user?.email || "Anonymous"
    });
  }

  const newStats = {
          ...prevStats,
          totalPuzzlesPlayed: prevStats.totalPuzzlesPlayed + 1,
          puzzlesCompleted: completedIds.length,
          puzzlesRemaining: allPuzzles.length - completedIds.length, // <-- ADD THIS LINE
          completedPuzzleIds: completedIds,
           completedPuzzleTimes: completedTimes, // <-- Save times
           completedPuzzleDifficulties: completedDifficulties, // <-- Add this line
              completedPuzzleAttempts, // <-- Save all attempts
          maxTimeSpent: Math.max(prevStats.maxTimeSpent, timeElapsed),
          minTimeSpent: timeElapsed < prevStats.minTimeSpent ? timeElapsed : prevStats.minTimeSpent,
        };
        if (user && user.uid) {
          saveUserStatistics(user.uid, newStats);
          console.log("Saved statistics to Firestore", newStats);
        }
        return newStats;
      });
    }
  };

  const resetGame = () => {
    setGameActive(true);
    setGameCompleted(false);
    setTimeElapsed(0);
    if (currentPuzzle) {
      shufflePuzzle();
    }
  };

const toggleSound = () => {
  setSoundEnabledState(prev => {
    const newValue = !prev;
    setSoundEnabled(newValue); // This is the imported function from audioUtils.ts
    return newValue;
  });
};

  const toggleMusic = () => {
    const newValue = !musicEnabled;
    setMusicEnabled(newValue);
    toggleBackgroundMusic(newValue);
    playTouchSound();
  };

  const setLanguage = (lang: 'en' | 'ar') => {
    setLanguageState(lang);
  };

  return (
    <GameContext.Provider
      value={{
        currentPuzzle,
        puzzlePieces,
        gameActive,
        difficulty,
        timeElapsed,
        gameCompleted,
        statistics,
        soundEnabled,
        musicEnabled,
        language,
        loadPuzzle,
        setDifficulty,
        shufflePuzzle,
        movePiece,
        resetGame,
        setGameCompleted,
        setStatistics,
        toggleSound,
        toggleMusic,
        setLanguage,
        setPuzzlePieces,
        setTimeElapsed,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
