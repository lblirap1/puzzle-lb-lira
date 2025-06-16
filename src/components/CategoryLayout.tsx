import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import InfoCard from '@/components/InfoCard';


const CategoryLayout = ({
  title,
  description,
  puzzles,
  language,
}: {
  title: string;
  description: string;
  puzzles: { id: string; name: string; year: string; imageUrl: string }[];
  language: 'en' | 'ar';
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition">
      <Navbar />
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12 mt-6">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 animate-slide-down">
            <span className="text-primary">{title}</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto animate-fade-in">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {puzzles.map((puzzle, index) => (
            <div
              key={puzzle.id}
              className={`animate-slide-up opacity-0`}
              style={{
                animationDelay: `${index * 0.15}s`,
                animationFillMode: 'forwards',
              }}
            >
              <div
                className="cursor-pointer transition-all duration-300 transform hover:translate-y-[-8px]"
                onClick={() => navigate(`/game/${puzzle.id}`)} // Navigate to the game page for the puzzle
              >
                <InfoCard
                  info={{
                    id: puzzle.id,
                    name: puzzle.name,
                    year: puzzle.year,
                    imageUrl: puzzle.imageUrl,
                  }}
                  isCategory={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryLayout;