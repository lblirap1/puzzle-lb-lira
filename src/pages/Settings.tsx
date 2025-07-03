import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Bell, BellOff, Mail, Languages, Info, User, TvMinimalPlay } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useGame } from '@/context/GameContext';
import { cn } from '@/lib/utils';
import { playTouchSound } from '@/utils/audioUtils';
import TutorialDialog from '@/components/TutorialDialog';
import withTranslation from '@/hoc/withTranslation';

const SettingsPage = ({ t }: { t: (key: string) => string }) => {
  const navigate = useNavigate();
  const { 
    soundEnabled, 
    musicEnabled, 
    language, 
    toggleSound, 
    toggleMusic, 
    setLanguage 
  } = useGame();

  const [showTutorial, setShowTutorial] = useState(false);

  const handleEmailClick = () => {
    playTouchSound();
    window.location.href = "mailto:support@lirapuzzle.com?subject=Lira%20Puzzle%20Feedback";
  };

  const handleProfileClick = () => {
    playTouchSound();
    navigate('/profile');
  };

  return (
    <div 
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition" 
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="flex items-center mb-8">
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold "
            onClick={() => {
              playTouchSound();
              navigate('/');
            }}
          >
            <ArrowLeft size={20} />
            <span>{t('backToHome')}</span>
          </button>
        </div>
        
        <h1 className="text-3xl font-bold mb-8 text-center">{t('settings')}</h1>
        
        <div className="space-y-6">
          {/* Profile Button Section */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-3 mb-4">
              <User className="text-primary" size={22} />
              <h2 className="text-xl font-semibold">{t('profile')}</h2>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {t('editProfile')}
            </p>
            
            <Button 
              className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
              onClick={handleProfileClick}
            >
              {t('viewProfile')}
            </Button>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-6">{t('sound')}</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {soundEnabled ? (
                    <Volume2 className="text-gold drop-shadow-[0_0_1px_rgba(0,0,0,0.7)]" size={22} />
                  ) : (
                    <VolumeX className="text-muted-foreground" size={22} />
                  )}
                  <span>{t('sound')}</span>
                </div>
                <Switch 
                  checked={soundEnabled} 
                  onCheckedChange={() => {
                    playTouchSound();
                    toggleSound();
                  }} 
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {musicEnabled ? (
                    <Bell className="text-gold drop-shadow-[0_0_1px_rgba(0,0,0,0.7)]" size={22} />
                  ) : (
                    <BellOff className="text-muted-foreground" size={22} />
                  )}
                  <span>{t('music')}</span>
                </div>
                <Switch 
                  checked={musicEnabled} 
                  onCheckedChange={() => {
                    playTouchSound();
                    toggleMusic();
                  }} 
                />
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-6">{t('language')}</h2>
            
            <div className="flex items-center space-x-3 mb-4">
              <Languages className="text-primary" size={22} />
              <span>{t('chooseLanguage')}</span>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                className={cn(
                  "py-3 px-4 rounded-lg flex items-center justify-center",
                  language === 'en' 
                    ? "bg-gold text-black font-medium" 
                    : "bg-secondary hover:bg-secondary/80"
                )}
                onClick={() => {
                  playTouchSound();
                  setLanguage('en');
                }}
              >
                {t('english')}
              </button>
              
              <button
                className={cn(
                  "py-3 px-4 rounded-lg flex items-center justify-center",
                  language === 'ar' 
                    ? "bg-gold text-black font-medium" 
                    : "bg-secondary hover:bg-secondary/80"
                )}
                onClick={() => {
                  playTouchSound();
                  setLanguage('ar');
                }}
              >
                {t('arabic')}
              </button>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-3 mb-4">
              <Info className="text-primary" size={22} />
              <h2 className="text-xl font-semibold">{t('about')}</h2>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {t('aboutDescription')}
            </p>
            <div>
              <div className="flex items-center space-x-3 mb-4">
              <TvMinimalPlay  className="text-primary" size={22} />
              <h2 className="text-xl font-semibold">{t('Tutorial')}</h2>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {t('aboutTutorial')}
            </p>
              <Button
                className="primary-button hover:text-gold hover:bg-black mb-4"
                type="button"
                onClick={() => {
                  playTouchSound();
                  setShowTutorial(true);
                }}
              >
                {t('showTutorial')}
              </Button>
              <TutorialDialog open={showTutorial} onOpenChange={setShowTutorial} />
            </div>
            <div className="flex items-center space-x-3 mb-4">
              <Mail className="text-primary" size={22} />
              <h3 className="text-lg font-medium">{t('contact')}</h3>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('contactDescription')}
            </p>
            
            <Button 
              className="primary-button hover:text-gold hover:bg-black"
              onClick={handleEmailClick}
            >
              {t('emailUs')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default withTranslation(SettingsPage);
