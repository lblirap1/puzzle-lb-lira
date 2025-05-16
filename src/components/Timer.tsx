
import { useEffect, useState } from 'react';
import { useGame } from '@/context/GameContext';
import { Timer as TimerIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimerProps {
  className?: string;
}

const Timer = ({ className }: TimerProps) => {
  const { timeElapsed, gameActive, gameCompleted } = useGame();
  const [pulseAnimation, setPulseAnimation] = useState(false);

  // Format time as mm:ss
  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Add pulse animation every 10 seconds
  useEffect(() => {
    if (timeElapsed > 0 && timeElapsed % 10 === 0 && gameActive && !gameCompleted) {
      setPulseAnimation(true);
      const timer = setTimeout(() => setPulseAnimation(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeElapsed, gameActive, gameCompleted]);

  return (
    <div 
      className={cn(
        "inline-flex items-center space-x-2 px-4 py-2 rounded-full",
        "bg-white/90 dark:bg-black/90 shadow-sm border border-gray-200 dark:border-gray-800",
        pulseAnimation && "animate-pulse-subtle",
        className
      )}
    >
      <TimerIcon 
        size={18} 
        className={cn(
          "text-primary",
          gameActive && !gameCompleted && "text-gold"
        )} 
      />
      <span className="font-mono font-medium">{formatTime(timeElapsed)}</span>
    </div>
  );
};

export default Timer;
