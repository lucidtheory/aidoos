import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY, SHARE_APP_NAMES } from '../utils/language';
import HintPill from './HintPill';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

const BlessingTipPill: FC<IBlessingTipPill> = ({
  visible,
  onClose,
  enterDelay,
}) => {
  const { language } = useContext(LanguageContext);

  const resolvedLanguage = useMemo(() => {
    const hasRequestedLanguage =
      LONG_COPY.WelcomeGreeting[language] != null &&
      LONG_COPY.BlessingCloser[language] != null &&
      SHARE_APP_NAMES[language] != null;

    return hasRequestedLanguage ? language : DEFAULT_LANGUAGE;
  }, [language]);

  const message = useMemo(() => {
    const greetingTemplate = LONG_COPY.WelcomeGreeting[resolvedLanguage];
    const appName = SHARE_APP_NAMES[resolvedLanguage];
    const closer = LONG_COPY.BlessingCloser[resolvedLanguage];

    return `${greetingTemplate.replace('{app}', appName)} ${closer}`;
  }, [resolvedLanguage]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={resolvedLanguage}
      onClose={onClose}
      icon="👋"
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
