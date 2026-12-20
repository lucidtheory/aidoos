import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import {
  DEFAULT_LANGUAGE,
  LONG_COPY,
  composeSnapplifyHintMessage,
} from '../utils/language';
import HintPill from './HintPill';

interface ISnapplifyHintPill {
  visible: boolean;
  onClose: () => void;
  /** Stagger (ms) before the entrance slide, forwarded to HintPill. */
  enterDelay?: number;
}

/**
 * Tip announcing Snapplify as an ebook store option. Wraps HintPill with the
 * localized Snapplify message; renders nothing while not visible.
 */
const SnapplifyHintPill: FC<ISnapplifyHintPill> = ({ visible, onClose, enterDelay }) => {
  const { language } = useContext(LanguageContext);

  const effectiveLanguage = LONG_COPY.SnapplifyHint[language] != null
    ? language
    : DEFAULT_LANGUAGE;

  const message = useMemo(
    () => composeSnapplifyHintMessage(effectiveLanguage),
    [effectiveLanguage],
  );

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={effectiveLanguage}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default SnapplifyHintPill;
