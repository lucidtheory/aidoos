import { FC, useContext } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY, SHARE_APP_NAMES } from '../utils/language';
import HintPill from './HintPill';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

const WAVE_ICON = '👋';

const BlessingTipPill: FC<IBlessingTipPill> = ({ visible, onClose, enterDelay }) => {
  const { language: contextLanguage } = useContext(LanguageContext);
  if (!visible) {
    return null;
  }
  const language = LONG_COPY.WelcomeGreeting[contextLanguage] != null ? contextLanguage : DEFAULT_LANGUAGE;
  const greeting = LONG_COPY.WelcomeGreeting[language].replace('{app}', SHARE_APP_NAMES[language]);
  const message = `${greeting} ${LONG_COPY.BlessingCloser[language]}`;
  return (
    <HintPill
      message={message}
      language={language}
      onClose={onClose}
      icon={WAVE_ICON}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
