
import { auth } from "../config/firebase.client";
import { User } from "firebase/auth";

export interface GameProgress {
  id: string;
  difficulty: string;
  time: number;
  date: string;
  completed: boolean;
  grid?: any; // Add your grid structure type here
}

const USER_PROGRESS_KEY = 'user_game_progress';

export const saveGameProgress = (progress: GameProgress): void => {
  const user = auth.currentUser;
  if (!user) return;
  
  const existingProgressJSON = localStorage.getItem(getUserProgressKey(user));
  const existingProgress: GameProgress[] = existingProgressJSON ? JSON.parse(existingProgressJSON) : [];
  
  // Check if we're updating an existing game or adding a new one
  const existingIndex = existingProgress.findIndex(p => p.id === progress.id);
  if (existingIndex >= 0) {
    existingProgress[existingIndex] = progress;
  } else {
    existingProgress.push(progress);
  }
  
  localStorage.setItem(getUserProgressKey(user), JSON.stringify(existingProgress));
};

export const getAllGameProgress = (): GameProgress[] => {
  const user = auth.currentUser;
  if (!user) return [];
  
  const progressJSON = localStorage.getItem(getUserProgressKey(user));
  return progressJSON ? JSON.parse(progressJSON) : [];
};

export const getGameProgress = (gameId: string): GameProgress | null => {
  const allProgress = getAllGameProgress();
  return allProgress.find(p => p.id === gameId) || null;
};

export const deleteGameProgress = (gameId: string): void => {
  const user = auth.currentUser;
  if (!user) return;
  
  const existingProgressJSON = localStorage.getItem(getUserProgressKey(user));
  if (!existingProgressJSON) return;
  
  const existingProgress: GameProgress[] = JSON.parse(existingProgressJSON);
  const updatedProgress = existingProgress.filter(p => p.id !== gameId);
  
  localStorage.setItem(getUserProgressKey(user), JSON.stringify(updatedProgress));
};

export const getUserStats = () => {
  const allProgress = getAllGameProgress();
  
  return {
    totalGames: allProgress.length,
    completedGames: allProgress.filter(p => p.completed).length,
    bestTime: allProgress.length > 0 
      ? Math.min(...allProgress.filter(p => p.completed).map(p => p.time)) 
      : 0,
    byDifficulty: {
      easy: allProgress.filter(p => p.difficulty === 'easy').length,
      medium: allProgress.filter(p => p.difficulty === 'medium').length,
      hard: allProgress.filter(p => p.difficulty === 'hard').length,
    }
  };
};

// Helper function to create user-specific storage keys
const getUserProgressKey = (user: User): string => {
  return `${USER_PROGRESS_KEY}_${user.uid}`;
};
