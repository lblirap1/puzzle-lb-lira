
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, Home, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGame } from '@/context/GameContext';
import { playTouchSound } from '@/utils/audioUtils';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useGame();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4',
        scrolled
          ? 'bg-white/90 dark:bg-black/90 backdrop-blur-md shadow-sm'
          : 'bg-transparent'
      )}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div 
          className="flex items-center space-x-2 cursor-pointer"
          onClick={() => { playTouchSound();navigate('/')}}
        >
          <span className="text-2xl font-bold text-primary">LB Lira</span>
          <span className="text-gold text-2xl font-bold">Puzzle</span>
        </div>

        <div className="flex space-x-4">
          <NavbarItem 
            icon={<Home size={20} />} 
            label={language === 'en' ? 'Home' : 'الرئيسية'} 
            active={isActive('/')} 
            onClick={() => { playTouchSound();navigate('/')} }
          />
          <NavbarItem 
            icon={<BarChart2 size={20} />} 
            label={language === 'en' ? 'Statistics' : 'الإحصائيات'} 
            active={isActive('/statistics')} 
            onClick={() => { playTouchSound();navigate('/statistics')} }
          />
          <NavbarItem 
            icon={<Settings size={20} />} 
            label={language === 'en' ? 'Settings' : 'الإعدادات'} 
            active={isActive('/settings')} 
            onClick={() => { playTouchSound();navigate('/settings')} }
          />
        </div>
      </div>
    </nav>
  );
};

interface NavbarItemProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavbarItem = ({ icon, label, active, onClick }: NavbarItemProps) => (
  <div
    className={cn(
      'flex items-center space-x-1 px-3 py-2 rounded-full cursor-pointer transition-all duration-300',
      active 
        ? 'bg-primary text-gold' 
        : 'hover:bg-secondary '
    )}
    onClick={onClick}
  >
    {icon}
    <span className="hidden md:inline">{label}</span>
  </div>
);

export default Navbar;
