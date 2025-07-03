import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/Navbar"; // <-- Add this line
import withTranslation from '@/hoc/withTranslation';

const NotFound = ({ t }: { t: (key: string) => string }) => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <Navbar />
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-4">{t('notFoundMessage')}</p>
      </div>
    </div>
  );
};

export default withTranslation(NotFound);
