
import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useIsMobile } from '@/hooks/use-mobile';

interface ConfettiProps {
  duration?: number;
}

const Confetti = ({ duration = 3000 }: ConfettiProps) => {
  const [isActive, setIsActive] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isActive) {
      // Adjust particle count based on device
      const particleCount = isMobile ? 50 : 100;
      
      // Fire confetti from left and right sides
      const leftConfetti = confetti.create(undefined, { 
        resize: true,
        useWorker: true 
      });
      
      const rightConfetti = confetti.create(undefined, { 
        resize: true,
        useWorker: true 
      });

      leftConfetti({
        particleCount: particleCount,
        spread: isMobile ? 50 : 70,
        origin: { x: 0.1, y: 0.5 }
      });

      rightConfetti({
        particleCount: particleCount,
        spread: isMobile ? 50 : 70,
        origin: { x: 0.9, y: 0.5 }
      });

      // Fire center confetti in a sequence
      const centerConfetti = () => {
        confetti({
          particleCount: isMobile ? 75 : 150,
          spread: isMobile ? 80 : 100,
          origin: { y: 0.7 }
        });
      };

      centerConfetti();
      
      const timer = setTimeout(() => {
        centerConfetti();
      }, 500);

      // Auto cleanup
      const cleanupTimer = setTimeout(() => {
        setIsActive(false);
      }, duration);

      return () => {
        clearTimeout(timer);
        clearTimeout(cleanupTimer);
      };
    }
  }, [isActive, duration, isMobile]);

  return null; // This is a non-visual component
};

export default Confetti;
