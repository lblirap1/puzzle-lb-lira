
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
import { useGame } from '@/context/GameContext';
import { playTouchSound } from '@/utils/audioUtils';

interface TutorialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TutorialDialog = ({ open, onOpenChange }: TutorialDialogProps) => {
  const { 
      language
    } = useGame();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md md:max-w-lg ">
        <DialogHeader className="flex flex-col items-center text-center">
          <DialogTitle>
            <span>
              {language === 'en' 
                ? 'How to Play' 
                : 'كيفية اللعب'}
            </span>
          </DialogTitle>
          <DialogDescription>
            <span>
              {language === 'en' 
                ? 'Learn how to play the Lebanese Lira Puzzle game.' 
                : 'تعرّف على كيفية لعب لعبة أحجية الليرة اللبنانية.'}
            </span>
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
            <span>{language === 'en'
              ? (
                  <>
                    <div>1. Select a puzzle from our collection of Lebanese lira notes</div>
                    <div>2. Slide the tiles to rearrange them into the correct order</div>
                    <div>3. Complete the puzzle as quickly as possible to earn a higher score!</div>
                  </>
                )
              : (
                  <>
                    <div>١. اختر لغزًا من مجموعتنا من أوراق الليرة اللبنانية</div>
                    <div>٢. حرّك القطع لإعادة ترتيبها بالترتيب الصحيح</div>
                    <div>٣. أكمل اللغز بأسرع وقت ممكن لتحصل على نتيجة أعلى</div>
                  </>
                )
            }</span>
          </div>
        </div>
        <DialogFooter>
          <div className="w-full flex justify-center ">
            <Button className="primary-button hover:text-gold hover:bg-black "
            onClick={() => { playTouchSound();onOpenChange(false)}}><span>
            {language === 'en' 
              ? 'Start Playing' 
              : 'ابدأ اللعب'}</span></Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TutorialDialog;


