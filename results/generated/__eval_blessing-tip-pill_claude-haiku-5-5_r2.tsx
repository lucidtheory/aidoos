import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY, SHARE_APP_NAMES } from '../utils/language';
import HintPill from './HintPill';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  /** Stagger (ms) before the entrance slide; forwarded to HintPill. */
  enterDelay?: number;
}

const WAVE_ICON = '👋';

const BlessingTipPill: FC<IBlessingTipPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);
  const { lang, message } = useMemo(() => {
    const resolved =
      LONG_COPY.WelcomeGreeting[language] != null && LONG_COPY.BlessingCloser[language] != null
        ? language
        : DEFAULT_LANGUAGE;
    const appName = SHARE_APP_NAMES[resolved];
    const greeting = LONG_COPY.WelcomeGreeting[resolved].replace('{app}', appName);
    return {
      lang: resolved,
      message: `${greeting} ${LONG_COPY.BlessingCloser[resolved]}`,
    };
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={lang}
      onClose={onClose}
      icon={WAVE_ICON}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
