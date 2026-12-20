import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import HintPill from './HintPill';

interface INavArrowsHintPill {
  visible: boolean;
  onClose: () => void;
  /** Entrance stagger so stacked tips file in gently. */
  enterDelay?: number;
}

const NavArrowsHintPill: FC<INavArrowsHintPill> = ({
  visible,
  onClose,
  enterDelay,
}) => {
  const { language } = useContext(LanguageContext);

  const message = useMemo(() => {
    const languageToUse = LONG_COPY.NavArrowsHint[language] != null
      ? language
      : DEFAULT_LANGUAGE;

    return LONG_COPY.NavArrowsHint[languageToUse];
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={language}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default NavArrowsHintPill;
