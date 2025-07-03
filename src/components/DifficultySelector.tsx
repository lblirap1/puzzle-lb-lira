import { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { playTouchSound } from '@/utils/audioUtils';

export const getDifficultyLabel = (value: number, language: 'en' | 'ar' = 'en') => {
  switch (value) {
    case 9: return language === 'en' ? 'Easy' : 'سهل';
    case 16: return language === 'en' ? 'Medium' : 'متوسط';
    case 25: return language === 'en' ? 'Hard' : 'صعب';
    case 36: return language === 'en' ? 'Expert' : 'خبير';
    // case 64: return language === 'en' ? 'Master' : 'محترف';
    default: return value.toString();
  }
};

const DifficultySelector = () => {
  const { difficulty, setDifficulty, language } = useGame();
  const [hoveredDifficulty, setHoveredDifficulty] = useState<number | null>(null);

  const difficultyLevels = [
    { value: 9, gridSize: '3×3', number: '1' },
    { value: 16, gridSize: '4×4', number: '2' },
    { value: 25, gridSize: '5×5', number: '3' },
    { value: 36, gridSize: '6×6', number: '4' },
    // { value: 64, gridSize: '8×8', number: '5' },
    // { value: 81, label: language === 'en' ? 'Grandmaster' : 'أستاذ كبير', gridSize: '9×9', number: '6' },
  ];

  const handleDifficultyChange = (values: number[]) => {
    // Find the closest difficulty level
    const closestDifficulty = difficultyLevels.reduce((prev, curr) => {
      return Math.abs(curr.value - values[0]) < Math.abs(prev.value - values[0]) ? curr : prev;
    });
    setDifficulty(closestDifficulty.value);
  };

  return (
    <div className="w-full max-w-md mx-auto mt-3" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="space-y-3">
        <div className="text-center mb-2">
          <h3 className="text-xl font-bold">
            {language === 'en' ? 'Puzzle Difficulty' : 'صعوبة اللغز'}
          </h3>
          <p className="text-muted-foreground text-sm">
            {language === 'en' ? 'Select the number of pieces' : 'حدد عدد القطع'}
          </p>
        </div>

        {/* <div className="px-4 pt-1">
          <Slider
            value={[difficulty]}
            min={9}
            max={81}
            step={1}
            onValueChange={handleDifficultyChange}
            className="my-6"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percentage = (e.clientX - rect.left) / rect.width;
              const value = 9 + percentage * (81 - 9);
              
              // Find the closest difficulty level
              const closest = difficultyLevels.reduce((prev, curr) => {
                return Math.abs(curr.value - value) < Math.abs(prev.value - value) ? curr : prev;
              });
              
              setHoveredDifficulty(closest.value);
            }}
            onMouseLeave={() => setHoveredDifficulty(null)}
          />
        </div> */}

        <div className="grid grid-cols-4 gap-2 px-4">
          {difficultyLevels.map((level) => (
            <Button
              key={level.value}
              variant="ghost"
              className={cn(
                "py-7 rounded-xl text-center transition-all text-xs md:text-sm flex flex-col items-center",
                difficulty === level.value 
                  ? "bg-gold text-black font-medium shadow-md" 
                  : hoveredDifficulty === level.value
                  ? "bg-secondary/80 font-medium"
                  : "bg-secondary/40 hover:bg-secondary/60"
              )}
              onClick={() => { playTouchSound();setDifficulty(level.value)}}
            >
              {/* <div className="font-bold text-lg mb-1">{level.number}</div> */}
              <div>{getDifficultyLabel(level.value, language)}</div>
              <div className="text-s opacity-100">{level.gridSize}</div>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DifficultySelector;
