
import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface TutorialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TutorialDialog = ({ open, onOpenChange }: TutorialDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md md:max-w-lg">
        <DialogHeader>
          <DialogTitle>How to Play</DialogTitle>
          <DialogDescription>
            Learn how to play the Lebanese Lira Puzzle game.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center space-y-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg border shadow-sm">
            <video
              className="w-full h-auto"
              controls
              autoPlay
              loop
              muted
              playsInline
              src="/videos/tutorial.mp4"
            >
              <source src="/videos/tutorial.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-300 text-center px-4">
            <p className="mb-2">1. Select a puzzle from our collection of Lebanese lira notes.</p>
            <p className="mb-2">2. Slide the tiles to rearrange them into the correct order.</p>
            <p className="mb-2">3. Complete the puzzle as quickly as possible to earn a higher score!</p>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Start Playing</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TutorialDialog;
