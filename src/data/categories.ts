import { Coins, Award, Banknote, Star, Medal, Box } from 'lucide-react';
import CoinsImage from '@/assets/images/coins.jpg';
import CoinsCommemorativesImage from '@/assets/images/coins-commemoratives.jpg';
import BanknotesImage from '@/assets/images/banknotes.jpg';
import BanknotesCommemorativesImage from '@/assets/images/banknotes-commemoratives.jpg';
import MedalsImage from '@/assets/images/medals.jpg';
import OthersImage from '@/assets/images/others.jpg';

export const categories = [
  {
    id: 'coins',
    name: 'Coins',
    nameAr: 'العملات المعدنية',
    description: 'Explore Lebanese coin puzzles',
    descriptionAr: 'استكشف ألغاز العملات المعدنية اللبنانية',
    icon: Coins,
    imageUrl: CoinsImage,
    route: '/categories/coins', // Route for the Coins page
  },
  {
    id: 'coins-commemoratives',
    name: 'Coins Commemoratives',
    nameAr: 'العملات التذكارية',
    description: 'Discover commemorative Lebanese coins',
    descriptionAr: 'اكتشف العملات المعدنية التذكارية اللبنانية',
    icon: Award,
    imageUrl: CoinsCommemorativesImage,
    route: '/categories/coins-commemoratives', // Route for the Coins Commemoratives page
  },
  {
    id: 'banknotes',
    name: 'Banknotes',
    nameAr: 'الأوراق النقدية',
    description: 'Solve puzzles featuring Lebanese banknotes',
    descriptionAr: 'حل الألغاز التي تعرض الأوراق النقدية اللبنانية',
    icon: Banknote,
    imageUrl: BanknotesImage,
    route: '/categories/banknotes', // Route for the Banknotes page
  },
  {
    id: 'banknotes-commemoratives',
    name: 'Banknotes Commemoratives',
    nameAr: 'الأوراق النقدية التذكارية',
    description: 'Special commemorative Lebanese banknotes',
    descriptionAr: 'الأوراق النقدية التذكارية اللبنانية الخاصة',
    icon: Star,
    imageUrl: BanknotesCommemorativesImage,
    route: '/categories/banknotes-commemoratives', // Route for the Banknotes Commemoratives page
  },
  {
    id: 'medals',
    name: 'Medals',
    nameAr: 'الميداليات',
    description: 'Lebanese medals and commemorative items',
    descriptionAr: 'الميداليات والقطع التذكارية اللبنانية',
    icon: Medal,
    imageUrl: MedalsImage,
    route: '/categories/medals', // Route for the Medals page
  },
  {
    id: 'others',
    name: 'Others',
    nameAr: 'أخرى',
    description: 'Other Lebanese currency collectibles',
    descriptionAr: 'مقتنيات العملة اللبنانية الأخرى',
    icon: Box,
    imageUrl: OthersImage,
    route: '/categories/others', // Route for the Others page
  },
];