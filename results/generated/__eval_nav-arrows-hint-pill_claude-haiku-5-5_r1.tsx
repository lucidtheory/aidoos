import { FC, useContext } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import HintPill from './HintPill';

interface INavArrowsHintPill {
  visible: boolean;
  onClose: () => void;
  /** Entrance stagger (ms) so stacked tips file in gently. */
  enterDelay?: number;
}

/**
 * One-time tip pointing at the offset arrows and the sun button.
 * Composes the shared HintPill; renders nothing when not visible.
 */
const NavArrowsHintPill: FC<INavArrowsHintPill> = ({ visible, onClose, enterDelay = 0 }) => {
  const { language } = useContext(LanguageContext);
  if (!visible) {
    return null;
  }
  const copyLanguage = LONG_COPY.NavArrowsHint[language] != null ? language : DEFAULT_LANGUAGE;
  return (
    <HintPill
      message={LONG_COPY.NavArrowsHint[copyLanguage]}
      language={copyLanguage}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default NavArrowsHintPill;
