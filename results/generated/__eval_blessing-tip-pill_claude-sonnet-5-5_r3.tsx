import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import {
  DEFAULT_LANGUAGE,
  LONG_COPY,
  SHARE_APP_NAMES,
} from '../utils/language';
import HintPill from './HintPill';

const WAVE_ICON = '👋';
const APP_PLACEHOLDER = '{app}';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  /** Stagger (ms) before the entrance slide, forwarded to HintPill. */
  enterDelay?: number;
}

/**
 * Welcome pill for existing installs that skip the first-run welcome:
 * greeting (with the app name filled in) followed by the blessing closer,
 * all in one language. Renders nothing when not visible.
 */
const BlessingTipPill: FC<IBlessingTipPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);

  const { message, effectiveLanguage } = useMemo(() => {
    const hasCopy =
      LONG_COPY.WelcomeGreeting[language] != null &&
      LONG_COPY.BlessingCloser[language] != null;
    const lang = hasCopy ? language : DEFAULT_LANGUAGE;
    const appName =
      SHARE_APP_NAMES[lang] ?? SHARE_APP_NAMES[DEFAULT_LANGUAGE];
    const greeting = LONG_COPY.WelcomeGreeting[lang]
      .split(APP_PLACEHOLDER)
      .join(appName);
    return {
      message: `${greeting} ${LONG_COPY.BlessingCloser[lang]}`,
      effectiveLanguage: lang,
    };
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={effectiveLanguage}
      onClose={onClose}
      icon={WAVE_ICON}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
