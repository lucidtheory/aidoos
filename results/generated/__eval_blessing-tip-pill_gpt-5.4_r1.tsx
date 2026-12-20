import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY, SHARE_APP_NAMES } from '../utils/language';
import HintPill from './HintPill';

const WAVE_ICON = '👋';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

const BlessingTipPill: FC<IBlessingTipPill> = ({
  visible,
  onClose,
  enterDelay = 0,
}) => {
  const { language } = useContext(LanguageContext);

  const resolvedLanguage = useMemo(() => {
    const hasWelcomeGreeting = LONG_COPY.WelcomeGreeting[language] != null;
    const hasBlessingCloser = LONG_COPY.BlessingCloser[language] != null;
    const hasShareAppName = SHARE_APP_NAMES[language] != null;

    return hasWelcomeGreeting && hasBlessingCloser && hasShareAppName
      ? language
      : DEFAULT_LANGUAGE;
  }, [language]);

  const message = useMemo(() => {
    const greetingTemplate = LONG_COPY.WelcomeGreeting[resolvedLanguage];
    const appName = SHARE_APP_NAMES[resolvedLanguage];
    const blessingCloser = LONG_COPY.BlessingCloser[resolvedLanguage];

    const greeting = greetingTemplate.replace('{app}', appName);

    return `${greeting} ${blessingCloser}`;
  }, [resolvedLanguage]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={resolvedLanguage}
      onClose={onClose}
      icon={WAVE_ICON}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
