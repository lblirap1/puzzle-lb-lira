import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Coins, Award, Banknote, Star, Medal, Box, Play } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import InfoCard from '@/components/InfoCard';
import { GameProvider, useGame } from '@/context/GameContext';
import { playTouchSound } from '@/utils/audioUtils';
import CoinsImage from '@/assets/images/coins.jpg';
import CoinsCommemorativesImage from '@/assets/images/coins-commemoratives.jpg';
import BanknotesImage from '@/assets/images/banknotes.jpg';
import BanknotesCommemorativesImage from '@/assets/images/banknotes-commemoratives.jpg';
import MedalsImage from '@/assets/images/medals.jpg';
import OthersImage from '@/assets/images/others.jpg';
import { OthersData } from '@/data/categories/others';
import { CoinsData } from '@/data/categories/coins';
import { CoinsCData } from '@/data/categories/coinsC';
import { MedalsData } from '@/data/categories/medals';
import { BanknotesData } from '@/data/categories/banknotes';
import { BanknotesCData } from '@/data/categories/banknotesC';
import { useAuth } from '@/context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import AdBanner from "@/components/AdBanner";

// Define categories with sample images for each
const categories = [
  {
    id: 'coins',
    name: 'Coins',
    nameAr: 'العملات المعدنية',
    description: 'Explore Lebanese coin puzzles',
    descriptionAr: 'استكشف ألغاز العملات المعدنية اللبنانية',
    imageUrl: CoinsImage,
    getData: () => CoinsData,
  },
  {
    id: 'coins-commemoratives',
    name: 'Coins Commemoratives',
    nameAr: 'العملات التذكارية',
    description: 'Discover commemorative Lebanese coins',
    descriptionAr: 'اكتشف العملات المعدنية التذكارية اللبنانية',
    imageUrl: CoinsCommemorativesImage,
    getData: () => CoinsCData,
  },
  {
    id: 'banknotes',
    name: 'Banknotes',
    nameAr: 'الأوراق النقدية',
    description: 'Solve puzzles featuring Lebanese banknotes',
    descriptionAr: 'حل الألغاز التي تعرض الأوراق النقدية اللبنانية',
    imageUrl: BanknotesImage,
    getData: () => BanknotesData,
  },
  {
    id: 'banknotes-commemoratives',
    name: 'Banknotes Commemoratives',
    nameAr: 'الأوراق النقدية التذكارية',
    description: 'Special commemorative Lebanese banknotes',
    descriptionAr: 'الأوراق النقدية التذكارية اللبنانية الخاصة',
    imageUrl: BanknotesCommemorativesImage,
    getData: () => BanknotesCData,
  },
  {
    id: 'medals',
    name: 'Medals',
    nameAr: 'الميداليات',
    description: 'Lebanese medals and commemorative items',
    descriptionAr: 'الميداليات والقطع التذكارية اللبنانية',
    imageUrl: MedalsImage,
    getData: () => MedalsData,
  },
  {
    id: 'others',
    name: 'Others',
    nameAr: 'أخرى',
    description: 'Other Lebanese currency collectibles',
    descriptionAr: 'مقتنيات العملة اللبنانية الأخرى',
    imageUrl: OthersImage,
    getData: () => OthersData,
  }
];

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, loadPuzzle } = useGame();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);


  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
  if (selectedCategory) {
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 50);
  }
}, [selectedCategory]);

useEffect(() => {
  setTimeout(() => {
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  }, 0);
}, [location.pathname]);

  const handleCategorySelect = (categoryId: string) => {
    playTouchSound();
    setSelectedCategory(categoryId);
    
  };

  const goBackToCategories = () => {
    playTouchSound();
    setSelectedCategory(null);
  };

  const selectedCategoryData = categories.find(c => c.id === selectedCategory);
const puzzles = selectedCategoryData ? selectedCategoryData.getData().puzzles : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition">
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12 mt-6">
           {selectedCategory ? (<></>
          ) : (
            <>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 animate-slide-down">
            <span className="text-primary">LB Lira</span>
            <span className="text-gold"> Puzzle</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto animate-fade-in">
            {language === 'en' 
              ? 'Discover Lebanese currency through interactive sliding puzzles. Test your skills and learn about Lebanese banknotes and coins.' 
              : 'اكتشف العملة اللبنانية من خلال ألغاز الانزلاق التفاعلية. اختبر مهاراتك وتعلم عن الأوراق النقدية والعملات المعدنية اللبنانية.'}
          </p>
          </>)}
        </div>
        
        <div className="mt-16">
          {selectedCategory ? (
            <>
              <div className="flex items-center mb-8">
               <div> <button 
                  className="flex items-center space-x-2 text-primary hover:font-bold " 
                  onClick={goBackToCategories}
                >
                  <ArrowRight size={20} className="rotate-180" />
                  <span>{language === 'en' ? 'Back to Categories' : 'العودة إلى الفئات'}</span>
                </button></div>
                <div className='flex-grow text-center'>
                <h2 className="text-4xl font-bold">
                  {language === 'en' 
                    ? categories.find(c => c.id === selectedCategory)?.name 
                    : categories.find(c => c.id === selectedCategory)?.nameAr}
                </h2></div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
  {puzzles.map((puzzle, index) => (
    <div 
      key={puzzle.id}
      className={`relative animate-slide-up opacity-0`}
      style={{ animationDelay: `${index * 0.15}s`, animationFillMode: 'forwards' }}
    >
      {/* Puzzle Card (clickable) */}
      <div 
        className="cursor-pointer transition-all duration-300 transform hover:translate-y-[-8px]"
        onClick={() => navigate('/game', { state: { puzzle } })}
      >
        <InfoCard 
          info={{
            id: puzzle.id,
            name: language === 'ar' ? puzzle.arName || puzzle.name : puzzle.name,
            year: language === 'ar' ? puzzle.arYear || puzzle.year : puzzle.year,
            dimensions: language === 'ar' ? puzzle.arDimensions || puzzle.dimensions : puzzle.dimensions,
            description: language === 'ar' ? puzzle.arDescription || puzzle.description : puzzle.description,
            imageUrl: puzzle.imageUrl,
          }} 
          isCategory={false}
        />
      </div>
    </div>
  ))}
</div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-center mb-8">
                {language === 'en' ? 'Select a Category' : 'اختر فئة'}
              </h2>
              
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="bg-gray-200 dark:bg-gray-800 rounded-xl h-64"></div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {categories.map((category, index) => (
                    <div 
                      key={category.id}
                      className={`animate-slide-up opacity-0`}
                      style={{ animationDelay: `${index * 0.15}s`, animationFillMode: 'forwards' }}
                    >
                      <div 
                        className="cursor-pointer transition-all duration-300 transform hover:translate-y-[-8px]"
                        onClick={() => handleCategorySelect(category.id)}
                      >
                        <InfoCard 
                          info={{
                            id: category.id,
                            name: language === 'en' ? category.name : category.nameAr,
                            description: language === 'en' ? category.description : category.descriptionAr,
                            imageUrl: category.imageUrl,
                          }} 
                          isCategory={true}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        <AdBanner />
      </div>
    </div>
  );
};

const Index = () => {
  return (
    <GameProvider>
      <HomePage />
    </GameProvider>
  );
};

export default Index;
