import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';

interface IWidgetOnboardingHintPill {
  visible: boolean;
  onClose: () => void;
}

/**
 * First-install tip pointing at the Widget button below the verse (opens the home-screen
 * widget instructions). Shows once per install for 60s; App.tsx owns the timer, the
 * once-only claim and the anchor/stacking with the arrow tip.
 */
const WidgetOnboardingHintPill: FC<IWidgetOnboardingHintPill> = ({ visible, onClose }) => {
  const { language } = useContext(LanguageContext);

  const hintLanguage = useMemo(
    () => (LONG_COPY.WidgetToolTip[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );
  const message = LONG_COPY.WidgetToolTip[hintLanguage];

  if (!visible) {
    return null;
  }

  return <HintPill message={message} language={hintLanguage} onClose={onClose} />;
};

export default WidgetOnboardingHintPill;
