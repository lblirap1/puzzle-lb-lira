
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Bell, BellOff, Mail, Languages, Info, User, TvMinimalPlay } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { GameProvider, useGame } from '@/context/GameContext';
import { cn } from '@/lib/utils';
import { playTouchSound } from '@/utils/audioUtils';
import TutorialDialog from '@/components/TutorialDialog';

import { useState } from 'react';

const SettingsPage = () => {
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

  
  // Translations
  const translations = {
    settings: language === 'en' ? 'Settings' : 'الإعدادات',
    backToHome: language === 'en' ? 'Back to Home' : 'العودة إلى الرئيسية',
    sound: language === 'en' ? 'Sound Effects' : 'المؤثرات الصوتية',
    music: language === 'en' ? 'Background Music' : 'الموسيقى الخلفية',
    notifications: language === 'en' ? 'Notifications' : 'الإشعارات',
    language: language === 'en' ? 'Language' : ' اللغة',
    chooseLanguage: language === 'en' ? 'Choose the Language' : 'اختر اللغة',
    english: language === 'en' ? 'English' : 'الإنجليزية',
    arabic: language === 'en' ? 'Arabic' : 'العربية',
    about: language === 'en' ? 'About' : 'حول',
    aboutDescription: language === 'en'
      ? 'LB Lira Puzzle is an educational game featuring Lebanese currency. Solve sliding puzzles to discover the rich history of Lebanese banknotes and coins.'
      : 'لغز الليرة اللبنانية هو لعبة تعليمية تعرض العملة اللبنانية. حل ألغاز الانزلاق لاكتشاف التاريخ الغني للأوراق النقدية والعملات المعدنية اللبنانية.',
    contact: language === 'en' ? 'Contact Us' : 'اتصل بنا',
    contactDescription: language === 'en'
      ? 'Have questions or feedback? Reach out to us via email.'
      : 'هل لديك أسئلة أو ملاحظات؟ تواصل معنا عبر البريد الإلكتروني.',
    emailUs: language === 'en' ? 'Email Us' : 'راسلنا',
    profile: language === 'en' ? 'Profile' : 'الملف الشخصي',
    viewProfile: language === 'en' ? 'View Profile' : 'عرض الملف الشخصي',
    editProfile: language === 'en' ? 'Edit your profile and view game progress' : 'تعديل الملف الشخصي وعرض تقدم اللعبة',
    Tutorial: language === 'en' ? 'Tutorial' : 'الشرح',
    aboutTutorial: language === 'en' ? 'Learn how to play the game and solve puzzles' : 'تعلم كيفية لعب اللعبة وحل الألغاز',
    Tutorialtext: language === 'en'
      ? `1. Select a puzzle from our collection of Lebanese lira notes
  2. Slide the tiles to rearrange them into the correct order
  3. Complete the puzzle as quickly as possible to earn a higher score!`
      : `١. اختر لغزًا من مجموعتنا من أوراق الليرة اللبنانية
  ٢. حرّك القطع لإعادة ترتيبها بالترتيب الصحيح
  ٣. أكمل اللغز بأسرع وقت ممكن لتحصل على نتيجة أعلى!`,
  };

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
            <span>{translations.backToHome}</span>
          </button>
        </div>
        
        <h1 className="text-3xl font-bold mb-8 text-center">{translations.settings}</h1>
        
        <div className="space-y-6">
          {/* Profile Button Section */}
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-3 mb-4">
              <User className="text-primary" size={22} />
              <h2 className="text-xl font-semibold">{translations.profile}</h2>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {translations.editProfile}
            </p>
            
            <Button 
              className="primary-button w-full sm:w-auto hover:text-gold hover:bg-black"
              onClick={handleProfileClick}
            >
              {translations.viewProfile}
            </Button>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-semibold mb-6">{translations.sound}</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {soundEnabled ? (
                    <Volume2 className="text-gold drop-shadow-[0_0_1px_rgba(0,0,0,0.7)]" size={22} />
                  ) : (
                    <VolumeX className="text-muted-foreground" size={22} />
                  )}
                  <span>{translations.sound}</span>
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
                  <span>{translations.music}</span>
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
            <h2 className="text-xl font-semibold mb-6">{translations.language}</h2>
            
            <div className="flex items-center space-x-3 mb-4">
              <Languages className="text-primary" size={22} />
              <span>{translations.chooseLanguage}</span>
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
                {translations.english}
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
                {translations.arabic}
              </button>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-3 mb-4">
              <Info className="text-primary" size={22} />
              <h2 className="text-xl font-semibold">{translations.about}</h2>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {translations.aboutDescription}
            </p>
            <div>
              <div className="flex items-center space-x-3 mb-4">
              <TvMinimalPlay  className="text-primary" size={22} />
              <h2 className="text-xl font-semibold">{translations.Tutorial}</h2>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {translations.aboutTutorial}
            </p>
              <Button
                className="primary-button hover:text-gold hover:bg-black mb-4"
                type="button"
                onClick={() => {
                  playTouchSound();
                  setShowTutorial(true);
                }}
              >
                {language === 'en' ? 'Show Tutorial' : 'عرض الشرح'}
              </Button>
              <TutorialDialog open={showTutorial} onOpenChange={setShowTutorial} />
            </div>
            <div className="flex items-center space-x-3 mb-4">
              <Mail className="text-primary" size={22} />
              <h3 className="text-lg font-medium">{translations.contact}</h3>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {translations.contactDescription}
            </p>
            
            <Button 
              className="primary-button hover:text-gold hover:bg-black"
              onClick={handleEmailClick}
            >
              {translations.emailUs}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Settings = () => {
  return (
    <GameProvider>
      <SettingsPage />
    </GameProvider>
  );
};

export default Settings;
