
import { CheckCircle, Award, Clock } from 'lucide-react';
import { PuzzleInfo } from '@/context/GameContext';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { useGame } from '@/context/GameContext';
import { useNavigate, useLocation } from 'react-router-dom';

interface CompletedPuzzleDetailsProps {
  puzzle: PuzzleInfo;
  timeElapsed: number;
  className?: string;
}


const CompletedPuzzleDetails = ({ puzzle, timeElapsed, className }: CompletedPuzzleDetailsProps) => {
  const isMobile = useIsMobile();
  
const { 
    language
  } = useGame();

 const navigate = useNavigate();

  // Format time elapsed in minutes and seconds
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn(
      "bg-white/90 dark:bg-black/90 p-4 sm:p-6 rounded-xl shadow-xl mx-auto", 
      isMobile ? "max-w-xs" : "max-w-md",
      className
    )}>
      <div className="flex items-center justify-around mb-4">
      <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full">
          <CheckCircle className={cn("text-green-600 dark:text-green-400", isMobile ? "h-6 w-6" : "h-7 w-7")} />
        </div>
        </div>
      <div className="flex items-center justify-between mb-4">
        
        <div className="flex items-center justify-center mb-4 text-amber-600 dark:text-amber-400">
        <Award className="h-5 w-5 mr-2" />
        <span className="font-medium">Puzzle Completed!</span>
      </div>
      <div className="flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400">
        <Clock className="h-5 w-5 mr-2" />
        <span>Time: {formatTime(timeElapsed)}</span>
      </div>
      
       
      </div>
      
      <h3 className={cn("font-bold mb-2 text-center", isMobile ? "text-xl" : "text-2xl")}>
        {puzzle.name} ({puzzle.year})
      </h3>
      
      
      
      {/* {puzzle.description && (
        <p className="text-gray-700 dark:text-gray-300 mb-4 text-center text-sm sm:text-base">
          {puzzle.description}
        </p>
      )} */}
      
     
      
      <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
        {puzzle.weight && (
          <div>
            <span className="font-medium">Weight:</span> {puzzle.weight}
          </div>
        )}
        
        {puzzle.dimensions && (
          <div>
            <span className="font-medium">Dimensions:</span> {puzzle.dimensions}
          </div>
        )}
        
        {puzzle.shape && (
          <div>
            <span className="font-medium">Shape:</span> {puzzle.shape}
          </div>
        )}
        
        {puzzle.diameter && (
          <div>
            <span className="font-medium">Diameter:</span> {puzzle.diameter}
          </div>
        )}
        
        {puzzle.composition && (
          <div>
            <span className="font-medium">Composition:</span> {puzzle.composition}
          </div>
        )}
        
        {puzzle.material && (
          <div>
            <span className="font-medium">Material:</span> {puzzle.material}
          </div>
        )}
        {puzzle.description && (
          <div>
            <span className="font-medium">Description:</span> {puzzle.description}
          </div>
        )}

      </div>
      <div className="flex justify-center mt-6">
        <Button
          variant="default"
          className="flex items-center rounded-ml bg-primary text-white hover:bg-white hover:text-black hover:font-heavy"
          onClick={() => navigate('/')}
        >
          <span>{language === 'en' ? 'Back to Home' : 'العودة إلى الرئيسية'}</span>
        </Button>
      </div>
    </div>
  );
};

export default CompletedPuzzleDetails;
