import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState, lazy, Suspense } from "react";
import { Capacitor } from '@capacitor/core';
import Index from "./pages/Index";
import Game from "./pages/Game";
import Settings from "./pages/Settings";
import Statistics from "./pages/Statistics";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { GameProvider } from "./context/GameContext";
import { AuthProvider } from "./context/AuthContext";

// Extend the Window interface to include gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

interface BackButtonCustomEvent extends CustomEvent {
  detail: {
    register: (priority: number, handler: () => boolean) => void;
  };
}

interface AppStateChangeEvent extends CustomEvent {
  detail: {
    isActive: boolean;
  };
}

const BackButtonHandler = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleBackButton = () => {
      if (location.pathname === "/") {
        if (window.confirm("Are you sure you want to exit the app?")) {
          window.close();
        }
      } else {
        navigate(-1);
      }
      return true;
    };

    const backButtonListener = (ev: BackButtonCustomEvent) => {
      ev.detail.register(10, handleBackButton);
    };

    document.addEventListener('ionBackButton', backButtonListener as EventListener);

    window.addEventListener('popstate', (e) => {
      if (location.pathname === "/") {
        e.preventDefault();
        if (window.confirm("Are you sure you want to exit the app?")) {
          window.close();
        }
      }
    });

    return () => {
      document.removeEventListener('ionBackButton', backButtonListener as EventListener);
      window.removeEventListener('popstate', () => {});
    };
  }, [navigate, location]);

  return null;
};

const AppLifecycleHandler = () => {
  useEffect(() => {
    const handleAppStateChange = (state: AppStateChangeEvent) => {
      console.log('App state changed:', state.detail);
      if (state.detail.isActive) {
        console.log('App is now active');
      } else {
        console.log('App went to background');
      }
    };

    document.addEventListener('ionAppStateChange', handleAppStateChange as EventListener);

    return () => {
      document.removeEventListener('ionAppStateChange', handleAppStateChange as EventListener);
    };
  }, []);

  return null;
};

const AppRouter = () => {
  return (
    <>
      <BackButtonHandler />
      <AppLifecycleHandler />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/game" element={<Game />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const queryClient = new QueryClient();

const GA_MEASUREMENT_ID = "G-XD745S0P3H"; // Replace with your ID

function usePageViews() {
  const location = useLocation();
  useEffect(() => {
    if (window.gtag) {
      window.gtag('config', GA_MEASUREMENT_ID, {
        page_path: location.pathname + location.search,
      });
    }
  }, [location]);
}

const App = () => {
  const [showTutorial, setShowTutorial] = useState(false);
  
  useEffect(() => {
    try {
      const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
      if (!hasSeenTutorial) {
        setShowTutorial(true);
        localStorage.setItem('hasSeenTutorial', 'true');
      }
    } catch (error) {
      console.error('Error accessing localStorage:', error);
    }
  }, []);
  
  const TutorialDialog = lazy(() => import('./components/TutorialDialog'));
  
  usePageViews();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <GameProvider>
            <Toaster />
            <Sonner />
            <AppRouter />
            {showTutorial && (
              <Suspense fallback={<div>Loading...</div>}>
                <TutorialDialog 
                  open={showTutorial} 
                  onOpenChange={setShowTutorial} 
                />
              </Suspense>
            )}
          </GameProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
