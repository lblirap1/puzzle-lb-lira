import { PuzzleInfo, useGame } from '@/context/GameContext';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface CategoryInfo {
  id: string;
  name: string;
  arName?: string;
  description?: string;
  arDescription?: string;
  imageUrl: string;
  icon?: LucideIcon;
}

interface InfoCardProps {
  info: PuzzleInfo | CategoryInfo;
  className?: string;
  isCategory?: boolean;

}

const InfoCard = ({ info, className,  isCategory = false }: InfoCardProps) => {
  // Cast info to any to access potential icon property
  const categoryInfo = info as CategoryInfo;
  const IconComponent = categoryInfo.icon;
   const { language } = useGame();

  return (
    <div
      className={cn(
        "bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden",
        "border border-gray-100 dark:border-gray-800",
        "transition-all duration-300 hover:shadow-xl",
      )}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="relative aspect-[9/9] overflow-hidden">
        <img 
          src={info.imageUrl} 
          alt={info.name} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-111"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end">
          <div className="p-4 text-white w-full flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold">
                {language === 'ar' ? info.arName || info.name : info.name}
              </h3>
              {!isCategory && 'year' in info && (
                <p className="text-white/100 text-xl">
                  {language === 'ar' ? info.arYear || info.year : info.year}
                </p>
              )}
            </div>
           
          </div>
        </div>
      </div>
      
      {/* <div className="p-4">
        {info.description && (
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
            {language === 'ar' ? info.arDescription || info.description : info.description}
          </p>
        )}
        
        {!isCategory && (
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400">
            {'material' in info && info.material && (
              <div className="flex items-center space-x-1">
                <span className="font-medium">Material:</span>
                <span>{info.material}</span>
              </div>
            )}
            
            {'dimensions' in info && info.dimensions && (
              <div className="flex items-center space-x-1">
                <span className="font-medium">
                  {language === 'ar' ? 'الحجم:' : 'Size:'}
                </span>
                <span>
                  {language === 'ar' ? info.arDimensions || info.dimensions : info.dimensions}
                </span>
              </div>
            )}
          </div>
        )}
      </div> */}
    </div>
  );
};

export default InfoCard;
