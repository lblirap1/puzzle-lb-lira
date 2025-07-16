import React, { useImperativeHandle, forwardRef } from 'react';
import { useState, useEffect, useRef } from 'react';
import { useGame } from '@/context/GameContext';
import type { PuzzlePiece as PuzzlePieceType } from '@/context/GameContext';
import { cn } from '@/lib/utils';
import { Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import CompletedPuzzleDetails from './CompletedPuzzleDetails';
import Confetti from './Confetti';
import { padImageToSquare } from '@/utils/imageToSquareUtils'; // import the utility
import { solvePuzzle } from '@/utils/slidePuzzleSolver'; // import the solver


interface PuzzleGridProps {
  size: number;
  aiHelpRef?: React.RefObject<() => void>;
}

const PuzzleGrid = forwardRef(({ size, aiHelpRef }: PuzzleGridProps, ref) => {
  const { 
    puzzlePieces, 
    gameActive, 
    gameCompleted, 
    movePiece, 
    currentPuzzle,
    setGameCompleted,
    timeElapsed,
    language
  } = useGame();
  
  const [gridSize, setGridSize] = useState<number>(Math.sqrt(size));
  const [animating, setAnimating] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [hintPiece, setHintPiece] = useState<number | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [squareImageUrl, setSquareImageUrl] = useState<string | null>(null);
  const [lastHintedPieceId, setLastHintedPieceId] = useState<number | null>(null);
  const lastMovedPiece = useRef<number | null>(null);

  useEffect(() => {
    setGridSize(Math.sqrt(size));
  }, [size]);

  useEffect(() => {
    if (gameCompleted) {
      setShowConfetti(true);
      
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [gameCompleted]);

  useEffect(() => {
    if (gameActive && !gameCompleted) {
      const isSolved = puzzlePieces.every(piece => 
        piece.currentPosition === piece.originalPosition
      );
      
      if (isSolved) {
        setGameCompleted(true);
      }
    }
  }, [puzzlePieces, gameActive, gameCompleted, setGameCompleted]);

  useEffect(() => {
    if (currentPuzzle?.imageUrl) {
      padImageToSquare(currentPuzzle.imageUrl, "#fff", currentPuzzle.name, "/images/others/numbers.png").then(setSquareImageUrl); // todo add this "public/images/IMG_bg.jpg" after the currentpuzzle.name
    }
  }, [currentPuzzle]);

  const getBlankPieceIndex = () => {
    return puzzlePieces.findIndex(piece => piece.id === size - 1);
  };

  const isAdjacent = (position1: number, position2: number): boolean => {
    // Get the current blank piece position
    if (position1 === position2) return false;
    
    // Check if they're in the same row and adjacent columns
    if (Math.floor(position1 / gridSize) === Math.floor(position2 / gridSize)) {
      return Math.abs(position1 - position2) === 1;
    }
    
    // Check if they're in the same column and adjacent rows
    if (position1 % gridSize === position2 % gridSize) {
      return Math.abs(position1 - position2) === gridSize;
    }
    
    return false;
  };

  const handlePieceClick = (index: number) => {
    if (!gameActive || gameCompleted || animating) return; // <-- removed paused
    
    // Find the piece at this position
    const clickedPiece = puzzlePieces.find(piece => piece.currentPosition === index);
    if (!clickedPiece) return;
    
    // Get the current blank piece position
    const blankPiece = puzzlePieces.find(piece => piece.id === size - 1);
    if (!blankPiece) return;
    
    const blankPosition = blankPiece.currentPosition;
    
    // Check if the clicked piece is adjacent to the blank space
    if (isAdjacent(index, blankPosition)) {
      setAnimating(true);
      
      lastMovedPiece.current = clickedPiece.id;
      
      setHintPiece(null);
      setShowHint(false);
      
      // Move the piece
      movePiece(clickedPiece.id);
      
      setTimeout(() => {
        setAnimating(false);
      }, 300);
    }
  };

  const findMovablePieces = (): number[] => {
    const movable: number[] = [];
    const blankPiece = puzzlePieces.find(piece => piece.id === size - 1);
    if (!blankPiece) return movable;
    
    const blankPosition = blankPiece.currentPosition;
    
    for (let i = 0; i < puzzlePieces.length; i++) {
      const piece = puzzlePieces.find(p => p.currentPosition === i);
      if (piece && isAdjacent(i, blankPosition)) {
        movable.push(i);
      }
    }
    
    return movable;
  };

  const showHintPiece = () => {
    if (!gameActive || gameCompleted) return;
    
    const movablePieces = findMovablePieces();
    
    let filteredPieces = movablePieces.filter(pos => {
      const piece = puzzlePieces.find(p => p.currentPosition === pos);
      return piece && piece.id !== lastMovedPiece.current;
    });
    
    if (filteredPieces.length === 0) {
      filteredPieces = movablePieces;
    }
    
    const randomPiece = filteredPieces[Math.floor(Math.random() * filteredPieces.length)];
    
    setHintPiece(randomPiece);
    setShowHint(true);
    
    setTimeout(() => {
      setShowHint(false);
      setHintPiece(null);
    }, 2000);
  };

  const aiHelp = () => {
    const state = Array(size);
    puzzlePieces.forEach(piece => {
      state[piece.currentPosition] = piece.id;
    });
    const solutionPath = solvePuzzle(state, gridSize, 100000);

    console.log("Current state for solver:", state);
    console.log("Solution path:", solutionPath);
    if (solutionPath && solutionPath.length > 1) {
      console.log("Full solution path:", solutionPath.map(step => step.movedPieceIndex));
    } else {
      console.warn("No solution found by solver.");
    }

    if (solutionPath && solutionPath.length > 1) {
      const nextMove = solutionPath[1];
      const movedPieceId = nextMove.movedPieceIndex;

      // Find the blank position in the current state
      const blankPosition = state.indexOf(size - 1);
      // Find the position of the piece to move
      const piecePosition = state.indexOf(movedPieceId);

      // Check if the suggested move is adjacent to the blank
      if (isAdjacent(piecePosition, blankPosition)) {
        const pieceToMove = puzzlePieces.find(piece => piece.id === movedPieceId);
        if (pieceToMove) {
          setHintPiece(pieceToMove.currentPosition);
          setShowHint(true);
          setLastHintedPieceId(movedPieceId);
          setTimeout(() => {
            setShowHint(false);
            setHintPiece(null);
          }, 2000);
        }
        return;
      } else {
        // This should never happen if the solver is correct!
        console.warn("Solver suggested a non-adjacent move! Falling back.");
      }
    }

    // Fallback: Best possible move
    const blankIndex = getBlankPieceIndex();
    const movable = puzzlePieces.filter(piece => isAdjacent(piece.currentPosition, blankIndex));
    let bestMovePosition = null;
    let bestScore = -Infinity;

    movable.forEach(piece => {
      const pieceAtBlankPos = puzzlePieces.find(p => p.currentPosition === blankIndex);
      const pieceToMoveSim = piece;

      const newPiecesCorrected = puzzlePieces.map(p => {
        if (p.id === pieceToMoveSim.id) {
          return { ...p, currentPosition: blankIndex };
        } else if (pieceAtBlankPos && p.id === pieceAtBlankPos.id) {
          return { ...p, currentPosition: pieceToMoveSim.currentPosition };
        } else {
          return p;
        }
      });

      const score = newPiecesCorrected.filter(p => p.currentPosition === p.originalPosition).length;
      if (score > bestScore) {
        bestScore = score;
        bestMovePosition = piece.currentPosition;
      }
    });

    console.log("Fallback best move position:", bestMovePosition);

    if (bestMovePosition !== null && bestMovePosition !== puzzlePieces.find(p => p.id === size - 1)?.currentPosition) {
      setHintPiece(bestMovePosition);
      setShowHint(true);
      setLastHintedPieceId(null);
      setTimeout(() => {
        setShowHint(false);
        setHintPiece(null);
      }, 2000);
    }
  };

  const getGridStyles = () => {
    return {
      gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
      gridTemplateRows: `repeat(${gridSize}, 1fr)`,
    };
  };

  useImperativeHandle(ref, () => ({
    aiHelp,
  }));

  if (gameCompleted && currentPuzzle) {
    return (
      <div className="w-full h-full rounded-xl overflow-hidden shadow-lg animate-scale-in">
        {showConfetti && <Confetti duration={5000} />}
        <div className="relative w-full h-full">
          <img 
            src={currentPuzzle.imageUrl} 
            alt={currentPuzzle.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm p-6 flex flex-col justify-center">
            <CompletedPuzzleDetails
              puzzle={currentPuzzle}
              timeElapsed={timeElapsed}
              className="animate-fade-in"
            />
          </div>
        </div>
        
      </div>
    );
  }

  // Create a map to render pieces in their current positions
  const piecesByPosition = puzzlePieces.reduce((acc, piece) => {
    acc[piece.currentPosition] = piece;
    return acc;
  }, {} as Record<number, PuzzlePieceType>);

  return (
    <div className="relative">
      <div 
        className="grid gap-1 w-full h-full"
        style={getGridStyles()}
      >
        {Array.from({ length: size }).map((_, index) => {
          const piece = piecesByPosition[index];
          
          if (!piece) {
            console.error("No piece found for position", index);
            return null;
          }
          
          // Find the blank piece
          const blankPiece = puzzlePieces.find(p => p.id === size - 1);
          const blankPosition = blankPiece ? blankPiece.currentPosition : -1;
          
          return (
            <PuzzlePiece 
              key={piece.id}
              piece={piece}
              index={index}
              gridSize={gridSize}
              isBlank={piece.id === size - 1}
              onClick={() => handlePieceClick(index)}
              isHint={showHint && index === hintPiece}
              isMovable={isAdjacent(index, blankPosition) && gameActive}
              squareImageUrl={squareImageUrl}
            />
          );
        })}
      </div>
      {/* {gameActive && !gameCompleted && (
  <div className="absolute bottom-4 left-4">
    <Button 
      size="icon" 
      variant="outline" 
      className="rounded-full bg-white/70 dark:bg-gray-800/70 hover:bg-white dark:hover:bg-gray-800"
      onClick={aiHelp}
      title={language === 'en' ? 'AI Help' : 'مساعدة الذكاء الاصطناعي'}
    >
      <Lightbulb className="h-5 w-5 text-amber-500" />
    </Button>
  </div>
)} */}
      {/* {gameActive && !gameCompleted && (
        <div className="absolute bottom-4 right-4">
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button 
                size="icon" 
                variant="outline" 
                className="rounded-full bg-white/70 dark:bg-gray-800/70 hover:bg-white dark:hover:bg-gray-800"
                onClick={showHintPiece}
              >
                <Lightbulb className="h-5 w-5 text-amber-500" />
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className="w-48">
              <div className="text-sm">
                {language === 'en' ? 'Click for a hint' : 'انقر للحصول على تلميح'}
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
      )} */}
    </div>
  );
});

interface PuzzlePieceProps {
  piece: PuzzlePieceType;
  index: number;
  gridSize: number;
  isBlank: boolean;
  isHint?: boolean;
  isMovable?: boolean;
  onClick: () => void;
  squareImageUrl?: string; // <-- add this
}

const PuzzlePiece = ({ piece, index, gridSize, isBlank, isHint, isMovable, onClick, squareImageUrl }: PuzzlePieceProps) => {
  const { currentPuzzle, gameActive } = useGame();
  
  if (!currentPuzzle) return null;

  // Using the piece ID (not current position) to determine the correct background position
  const id = piece.id;
  const row = Math.floor(id / gridSize);
  const col = id % gridSize;
  
  const bgStyle = isBlank || !squareImageUrl
    ? {}
    : {
        backgroundImage: `url(${squareImageUrl})`,
        backgroundSize: `${gridSize * 100}%`,
        backgroundPosition: `${col * 100 / (gridSize - 1)}% ${row * 100 / (gridSize - 1)}%`,
      };

  return (
    <div
      className={cn(
        "puzzle-piece aspect-square",
        "transition-all duration-300",
        isBlank ? "bg-gray-200/50 dark:bg-gray-800/50" : "hover:shadow-lg",
        isMovable && !isBlank && "ring-2 ring-yellow-500 dark:ring-yellow-600 ring-opacity-50",
        isHint && "ring-4 ring-amber-400 dark:ring-amber-500 animate-pulse",
        "transform hover:scale-[1.02] active:scale-[0.98]",
        gameActive && !isBlank ? "cursor-pointer" : "cursor-default",
        !isBlank && "animate-fade-in"
      )}
      style={bgStyle}
      onClick={onClick}
    />
  );
};

export default PuzzleGrid;