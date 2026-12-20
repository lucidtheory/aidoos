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
const APP_PLACEHOLDER = '{app}';

/**
 * Greets existing installs (who skip the first-run welcome) with a wave pill.
 * Message = WelcomeGreeting (with {app} filled in) + ' ' + BlessingCloser, same language.
 */
const BlessingTipPill: FC<IBlessingTipPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);
  if (!visible) {
    return null;
  }
  const lang =
    LONG_COPY.WelcomeGreeting[language] != null && LONG_COPY.BlessingCloser[language] != null
      ? language
      : DEFAULT_LANGUAGE;
  const appName = SHARE_APP_NAMES[lang] ?? '';
  const greeting = (LONG_COPY.WelcomeGreeting[lang] ?? '').split(APP_PLACEHOLDER).join(appName);
  const closer = LONG_COPY.BlessingCloser[lang] ?? '';
  const message = `${greeting} ${closer}`;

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
