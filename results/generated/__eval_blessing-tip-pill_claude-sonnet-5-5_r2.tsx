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
 * Welcome greeting + blessing shown as a HintPill (👋) to existing installs that
 * skipped the first-run welcome. Greeting and closer share one language, falling
 * back to DEFAULT_LANGUAGE when any needed copy is missing.
 */
const BlessingTipPill: FC<IBlessingTipPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);

  const { message, messageLanguage } = useMemo(() => {
    const hasAllCopy =
      LONG_COPY.WelcomeGreeting[language] != null &&
      LONG_COPY.BlessingCloser[language] != null &&
      SHARE_APP_NAMES[language] != null;
    const lang = hasAllCopy ? language : DEFAULT_LANGUAGE;
    const greeting = LONG_COPY.WelcomeGreeting[lang]
      .split(APP_PLACEHOLDER)
      .join(SHARE_APP_NAMES[lang]);
    return {
      message: `${greeting} ${LONG_COPY.BlessingCloser[lang]}`,
      messageLanguage: lang,
    };
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={messageLanguage}
      onClose={onClose}
      icon={WAVE_ICON}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
