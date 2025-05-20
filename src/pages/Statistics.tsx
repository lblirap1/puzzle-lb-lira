import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, Clock, PieChart, BarChart } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { GameProvider, useGame } from '@/context/GameContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { playTouchSound } from '@/utils/audioUtils';

const StatisticsPage = () => {
  const navigate = useNavigate();
  const { statistics, language } = useGame();
  const { user } = useAuth();

  // Format time as mm:ss
  const formatTime = (totalSeconds: number) => {
    if (totalSeconds === 0 || totalSeconds === Number.MAX_SAFE_INTEGER) return '--:--';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Calculate completion percentage
  const completionPercentage = statistics.totalPuzzlesPlayed > 0 
    ? Math.round((statistics.puzzlesCompleted / statistics.totalPuzzlesPlayed) * 100) 
    : 0;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-800 text-center relative max-w-md w-full">
          <button
            className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xl"
            onClick={() => navigate('/')}
            aria-label="Close"
          >
            &times;
          </button>
          <h2 className="text-2xl font-bold mb-4">
            {language === 'en'
              ? 'Please log in to view your statistics'
              : 'يرجى تسجيل الدخول لعرض إحصائياتك'}
          </h2>
          <button
            className="mt-4 px-6 py-2 bg-primary text-white rounded hover:bg-primary-dark"
            onClick={() => navigate('/profile')}
          >
            {language === 'en' ? 'Sign In' : 'تسجيل الدخول'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <button
            className="flex items-center space-x-2 text-primary hover:font-bold"
            onClick={() => { playTouchSound();
                              navigate('/');}}
          >
            <ArrowLeft size={20} />
            <span>{language === 'en' ? 'Back to Home' : 'العودة إلى الرئيسية'}</span>
          </button>
        </div>
        
        <h1 className="text-3xl font-bold mb-8 text-center">
          {language === 'en' ? 'Your Statistics' : 'إحصائياتك'}
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <StatCard
            icon={<PieChart size={24} className="text-gold" />}
            title={language === 'en' ? 'Puzzles Played' : 'الألغاز التي لعبتها'}
            value={statistics.totalPuzzlesPlayed.toString()}
          />
          
          <StatCard
            icon={<Award size={24} className="text-gold" />}
            title={language === 'en' ? 'Completion Rate' : 'معدل الإكمال'}
            value={`${completionPercentage}%`}
          />
          
          <StatCard
            icon={<Clock size={24} className="text-gold" />}
            title={language === 'en' ? 'Best Time' : 'أفضل وقت'}
            value={formatTime(statistics.minTimeSpent)}
          />
          
          <StatCard
            icon={<Clock size={24} className="text-gold" />}
            title={language === 'en' ? 'Longest Time' : 'أطول وقت'}
            value={formatTime(statistics.maxTimeSpent)}
          />
        </div>
        
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold mb-6 flex items-center">
            <BarChart size={24} className="text-primary mr-2" />
            {language === 'en' ? 'Puzzle Completion' : 'إكمال الألغاز'}
          </h2>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-m mb-2">
                <span className="text-gray-900">
                  {language === 'en' ? 'Completed' : 'مكتمل'}
                </span>
                <span className="text-xl font-m">{statistics.puzzlesCompleted}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gold"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-m mb-2">
                <span className="text-gray-900">
                  {language === 'en' ? 'In Progress' : 'قيد التقدم'}
                </span>
                <span className="text-xl font-medium">{statistics.puzzlesIncomplete}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500"
                  style={{ width: `${statistics.totalPuzzlesPlayed > 0 ? (statistics.puzzlesIncomplete / statistics.totalPuzzlesPlayed) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-m mb-2">
                <span className="text-gray-900">
                  {language === 'en' ? 'Remaining' : 'متبقي'}
                </span>
                <span className="text-xl font-medium">{statistics.puzzlesRemaining}</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gray-400"
                  style={{ width: `${statistics.totalPuzzlesPlayed + statistics.puzzlesRemaining > 0 ? (statistics.puzzlesRemaining / (statistics.totalPuzzlesPlayed + statistics.puzzlesRemaining)) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
}

const StatCard = ({ icon, title, value }: StatCardProps) => (
  <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-800">
    <div className="flex items-center space-x-4">
      <div className="p-2 bg-gray-50 rounded-full ">
        {icon}
      </div>
      <div className="flex items-center justify-between w-full">
        <h3 className="text-m font-medium font text-gray-900 dark:text-gray-900">{title}</h3>
        <div className="text-xl font-m">{value}</div>
      </div>
    </div>
  </div>
);

const Statistics = () => {
  return (
    <GameProvider>
      <StatisticsPage />
    </GameProvider>
  );
};

export default Statistics;
