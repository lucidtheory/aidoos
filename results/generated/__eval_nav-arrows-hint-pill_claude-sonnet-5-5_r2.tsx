import { FC, useContext, useMemo } from 'react';
import HintPill from './HintPill';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';

interface INavArrowsHintPill {
  visible: boolean;
  onClose: () => void;
  /** Stagger (ms) before the entrance slide, so stacked tips file in gently. */
  enterDelay?: number;
}

/**
 * One-time tip pointing first-time users at the offset arrows and the sun button.
 * Composes the shared HintPill; renders nothing when not visible.
 */
const NavArrowsHintPill: FC<INavArrowsHintPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);
  const copyLanguage = useMemo(
    () => (LONG_COPY.NavArrowsHint[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );
  const message = LONG_COPY.NavArrowsHint[copyLanguage];

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={copyLanguage}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default NavArrowsHintPill;
