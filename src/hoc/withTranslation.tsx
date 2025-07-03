import React, { useContext, useEffect, useState } from 'react';
import translationsData from '../locales/translations.json';
import { useGame } from '../context/GameContext';

export type TranslationFunction = (key: string) => string;

export interface WithTranslationProps {
  t: TranslationFunction;
}

function withTranslation<P extends object>(Component: React.ComponentType<P & WithTranslationProps>) {
  return function WrappedComponent(props: P) {
    const { language } = useGame();
    const [translations, setTranslations] = useState(translationsData[language] || {});

    useEffect(() => {
      setTranslations(translationsData[language] || {});
    }, [language]);

    const t: TranslationFunction = (key: string) => {
      return translations[key] || key;
    };

    return <Component {...props} t={t} />;
  };
}

export default withTranslation;
