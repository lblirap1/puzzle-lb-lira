import { CoinsData } from '@/data/categories/coins';
import { CoinsCData } from '@/data/categories/coinsC';
import { BanknotesData } from '@/data/categories/banknotes';
import { BanknotesCData } from '@/data/categories/banknotesC';
import { MedalsData } from '@/data/categories/medals';
import { OthersData } from '@/data/categories/others';

const allPuzzles = [
  ...CoinsData.puzzles.map(p => ({ ...p, category: 'Coins' })),
  ...CoinsCData.puzzles.map(p => ({ ...p, category: 'Coins Commemoratives' })),
  ...BanknotesData.puzzles.map(p => ({ ...p, category: 'Banknotes' })),
  ...BanknotesCData.puzzles.map(p => ({ ...p, category: 'Banknotes Commemoratives' })),
  ...MedalsData.puzzles.map(p => ({ ...p, category: 'Medals' })),
  ...OthersData.puzzles.map(p => ({ ...p, category: 'Others' })),
];

export default allPuzzles;