import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import {clientDB as db} from "@/config/firebase.client";
import allPuzzles from "@/data/allPuzzles";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Attempt = { time: number; playerName: string };
type LeaderboardEntry = {
  puzzleId: string;
  puzzleName: string;
  puzzleYear?: string;
  difficulty: string;
  bestTime: number;
  playerName: string;
};

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

interface LeaderboardTableProps {
  language: string;
}

const LeaderboardTable = ({ language }: LeaderboardTableProps) => {
  const [bestTimes, setBestTimes] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const usersSnapshot = await getDocs(collection(db, "users"));
      const allAttempts: {
        [puzzleId: string]: {
          [difficulty: string]: Attempt[];
        };
      } = {};

      usersSnapshot.forEach((docSnap) => {
        const userData = docSnap.data();
        const name = userData.name || userData.displayName || "Anonymous";
        const attempts =
          userData.completedPuzzleAttempts ||
          userData.statistics?.completedPuzzleAttempts ||
          {};

        Object.entries(attempts).forEach(([puzzleId, difficulties]) => {
          Object.entries(difficulties as any).forEach(([difficulty, arr]) => {
            if (!allAttempts[puzzleId]) allAttempts[puzzleId] = {};
            if (!allAttempts[puzzleId][difficulty])
              allAttempts[puzzleId][difficulty] = [];
            (arr as any[]).forEach((attempt: any) => {
              if (typeof attempt === "number") {
                allAttempts[puzzleId][difficulty].push({
                  time: attempt,
                  playerName: name,
                });
              } else {
                allAttempts[puzzleId][difficulty].push({
                  time: attempt.time,
                  playerName: attempt.playerName || name,
                });
              }
            });
          });
        });
      });

      const best: LeaderboardEntry[] = [];
      Object.entries(allAttempts).forEach(([puzzleId, difficulties]) => {
        Object.entries(difficulties).forEach(([difficulty, attempts]) => {
          const bestAttempt = attempts.reduce(
            (min, curr) => (curr.time < min.time ? curr : min),
            attempts[0]
          );
          const puzzle = allPuzzles.find(
            (p) => p.id.toString() === puzzleId
          );
          best.push({
            puzzleId,
            puzzleName: puzzle ? puzzle.name : puzzleId,
            puzzleYear: puzzle?.year,
            difficulty,
            bestTime: bestAttempt.time,
            playerName: bestAttempt.playerName,
          });
        });
      });

      best.sort((a, b) => {
        if (a.puzzleName !== b.puzzleName)
          return a.puzzleName.localeCompare(b.puzzleName);
        if (a.difficulty !== b.difficulty)
          return a.difficulty.localeCompare(b.difficulty);
        return a.bestTime - b.bestTime;
      });

      setBestTimes(best);
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  return (
    <div
      className=" bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 page-transition "
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>
              {language === "en"
                ? "🏆 Leaderboard: Best Players by Puzzle & Difficulty"
                : "🏆 لوحة الصدارة: أفضل اللاعبين حسب اللغز والصعوبة"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-lg">
                {language === "en" ? "Loading..." : "جارٍ التحميل..."}
              </div>
            ) : bestTimes.length === 0 ? (
              <div className="text-center py-8 text-lg">
                {language === "en" ? "No results yet." : "لا توجد نتائج بعد."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border border-gray-200 dark:border-gray-700">
                  <thead>
                    <tr>
                      <th className="text-center py-2 px-3 border-b">
                        {language === "en" ? "Puzzle" : " اسم اللغز "}
                      </th>
                      <th className="text-center py-2 px-3 border-b">
                        {language === "en" ? "Difficulty" : "الصعوبة"}
                      </th>
                      <th className="text-center py-2 px-3 border-b">
                        {language === "en" ? "Best Time" : "أفضل وقت"}
                      </th>
                      <th className="text-center py-2 px-3 border-b">
                        {language === "en" ? "Player" : "اللاعب"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {bestTimes.map((entry, idx) => (
                      <tr
                        key={`${entry.puzzleId}-${entry.difficulty}`}
                        className={
                          idx % 2 === 0
                            ? "bg-white dark:bg-gray-900"
                            : "bg-gray-100 dark:bg-gray-800"
                        }
                      >
                        <td className="py-2 px-3 text-center">
                          {entry.puzzleName}{" "}
                          {entry.puzzleYear ? `${entry.puzzleYear}` : ""}
                        </td>
                        <td className="py-2 px-3 text-center">{entry.difficulty}</td>
                        <td className="py-2 px-3 text-center">
                          {formatTime(entry.bestTime)}
                        </td>
                        <td className="py-2 px-3 text-center">{entry.playerName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LeaderboardTable;