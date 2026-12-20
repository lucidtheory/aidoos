import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';

interface INavArrowsHintPill {
  visible: boolean;
  onClose: () => void;
  /** Entrance stagger (ms) so stacked tips file in gently. */
  enterDelay?: number;
}

/**
 * One-time tip for the offset arrows and the sun button. Dismissed by the ✕
 * or by the first arrow/sun tap (App.tsx wires both); never auto-fades.
 */
const NavArrowsHintPill: FC<INavArrowsHintPill> = ({ visible, onClose, enterDelay = 0 }) => {
  const { language } = useContext(LanguageContext);

  const hintLanguage = useMemo(
    () => (LONG_COPY.NavArrowsHint[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );
  const message = LONG_COPY.NavArrowsHint[hintLanguage];

  if (!visible) {
    return null;
  }

  return (
      <HintPill
        message={message}
        language={hintLanguage}
        onClose={onClose}
        enterDelay={enterDelay}
      />
    );
};

export default NavArrowsHintPill;
