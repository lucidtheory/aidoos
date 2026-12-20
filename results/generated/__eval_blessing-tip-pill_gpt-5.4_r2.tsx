import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY, SHARE_APP_NAMES } from '../utils/language';
import HintPill from './HintPill';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

const WAVE_ICON = '👋';

const BlessingTipPill: FC<IBlessingTipPill> = ({
  visible,
  onClose,
  enterDelay,
}) => {
  const { language } = useContext(LanguageContext);

  const copyLanguage = useMemo(() => {
    const hasGreeting = LONG_COPY.WelcomeGreeting[language] != null;
    const hasCloser = LONG_COPY.BlessingCloser[language] != null;
    const hasAppName = SHARE_APP_NAMES[language] != null;

    return hasGreeting && hasCloser && hasAppName
      ? language
      : DEFAULT_LANGUAGE;
  }, [language]);

  const message = useMemo(() => {
    const greetingTemplate = LONG_COPY.WelcomeGreeting[copyLanguage];
    const appName = SHARE_APP_NAMES[copyLanguage];
    const closer = LONG_COPY.BlessingCloser[copyLanguage];

    return `${greetingTemplate.replace('{app}', appName)} ${closer}`;
  }, [copyLanguage]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={copyLanguage}
      onClose={onClose}
      icon={WAVE_ICON}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
