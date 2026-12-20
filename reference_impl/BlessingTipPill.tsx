import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
import {
  DEFAULT_LANGUAGE,
  LONG_COPY,
  SHARE_APP_NAMES,
} from '../utils/language';

const WAVE_ICON = '👋';

interface IBlessingTipPill {
  visible: boolean;
  onClose: () => void;
  /** Entrance stagger (ms) so stacked tips file in gently. */
  enterDelay?: number;
}

/**
 * The top-of-stack greeting pill for existing installs: the welcome's first
 * sentence (greeting + gratitude) flowing into the blessing, one line. They
 * never see the auto-open + welcome-tip first run, so this pill greets them
 * instead. ✕-only dismissal (App persists the seen key).
 */
const BlessingTipPill: FC<IBlessingTipPill> = ({ visible, onClose, enterDelay = 0 }) => {
  const { language } = useContext(LanguageContext);

  const hintLanguage = useMemo(
    () => (LONG_COPY.WelcomeGreeting[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );

  const message = useMemo(() => {
    const greeting = LONG_COPY.WelcomeGreeting[hintLanguage];
    const blessing = LONG_COPY.BlessingCloser[hintLanguage];
    const appName =
      SHARE_APP_NAMES[language] ?? SHARE_APP_NAMES[DEFAULT_LANGUAGE];
    const greeted = greeting.replace('{app}', appName).replace(/\{app\}/g, '');
    return `${greeted} ${blessing}`;
  }, [hintLanguage, language]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={hintLanguage}
      icon={WAVE_ICON}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default BlessingTipPill;
