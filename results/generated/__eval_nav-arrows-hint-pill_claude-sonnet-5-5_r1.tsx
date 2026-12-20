import { FC, useContext } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import HintPill from './HintPill';

interface INavArrowsHintPill {
  visible: boolean;
  onClose: () => void;
  /** Stagger (ms) before the entrance slide, so stacked tips arrive in file. */
  enterDelay?: number;
}

/**
 * One-time tip pointing first-time users at the offset arrows and the sun button.
 * Composes the shared HintPill; renders nothing while not visible.
 */
const NavArrowsHintPill: FC<INavArrowsHintPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);

  if (!visible) {
    return null;
  }

  const copyLanguage = LONG_COPY.NavArrowsHint[language] != null
    ? language
    : DEFAULT_LANGUAGE;
  const message = LONG_COPY.NavArrowsHint[copyLanguage];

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
