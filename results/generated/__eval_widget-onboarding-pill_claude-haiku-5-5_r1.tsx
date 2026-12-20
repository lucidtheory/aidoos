import { FC, useContext } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import HintPill from './HintPill';

interface IWidgetOnboardingHintPill {
  visible: boolean;
  onClose: () => void;
}

/**
 * First-install tip pointing at the Widget button. Renders nothing when not visible;
 * App.tsx owns the show-once timing.
 */
const WidgetOnboardingHintPill: FC<IWidgetOnboardingHintPill> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);

  if (!visible) {
    return null;
  }

  const copyLanguage = LONG_COPY.WidgetToolTip[language] != null ? language : DEFAULT_LANGUAGE;
  const message = LONG_COPY.WidgetToolTip[copyLanguage];

  return <HintPill message={message} language={copyLanguage} onClose={onClose} />;
};

export default WidgetOnboardingHintPill;
