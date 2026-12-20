import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from '../components/HintPill';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';

interface INavArrowsHintPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

const NavArrowsHintPill: FC<INavArrowsHintPill> = ({
  visible,
  onClose,
  enterDelay = 0,
}) => {
  const { language } = useContext(LanguageContext);

  const message = useMemo(() => {
    const copyLanguage = LONG_COPY.NavArrowsHint[language] != null
      ? language
      : DEFAULT_LANGUAGE;

    return LONG_COPY.NavArrowsHint[copyLanguage];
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
