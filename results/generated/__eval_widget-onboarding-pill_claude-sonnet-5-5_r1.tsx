import { FC, useContext } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import HintPill from './HintPill';

interface IWidgetOnboardingHintPill {
  visible: boolean;
  onClose: () => void;
}

/**
 * First-install tip pointing at the Widget button. Thin wrapper over the shared
 * HintPill; App.tsx owns the show-once timing, this only renders when visible.
 */
const WidgetOnboardingHintPill: FC<IWidgetOnboardingHintPill> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);

  if (!visible) {
    return null;
  }

  const effectiveLanguage = LONG_COPY.WidgetToolTip[language] != null
    ? language
    : DEFAULT_LANGUAGE;
  const message = LONG_COPY.WidgetToolTip[effectiveLanguage];

  return (
    <HintPill
      message={message}
      language={effectiveLanguage}
      onClose={onClose}
    />
  );
};

export default WidgetOnboardingHintPill;
