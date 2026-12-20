import { FC, useContext } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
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

  if (!visible) {
    return null;
  }

  const copyLanguage = LONG_COPY.NavArrowsHint[language] != null
    ? language
    : DEFAULT_LANGUAGE;
  const message = LONG_COPY.NavArrowsHint[copyLanguage]
    ?? LONG_COPY.NavArrowsHint[DEFAULT_LANGUAGE];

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
