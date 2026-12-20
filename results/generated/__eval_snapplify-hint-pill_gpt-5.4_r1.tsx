import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
import {
  composeSnapplifyHintMessage,
  DEFAULT_LANGUAGE,
  LONG_COPY,
} from '../utils/language';

interface ISnapplifyHintPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

/**
 * Thin wrapper around the shared hint pill for the Snapplify store announcement.
 * Copy fallback is resolved here so the shared pill receives a language/font pair
 * that matches available localized text.
 */
const SnapplifyHintPill: FC<ISnapplifyHintPill> = ({
  visible,
  onClose,
  enterDelay,
}) => {
  const { language } = useContext(LanguageContext);

  const hintLanguage = useMemo(
    () =>
      LONG_COPY.SnapplifyHint[language] != null
        ? language
        : DEFAULT_LANGUAGE,
    [language],
  );

  const message = useMemo(
    () => composeSnapplifyHintMessage(hintLanguage),
    [hintLanguage],
  );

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

export default SnapplifyHintPill;
