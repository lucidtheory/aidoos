import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import { composeSnapplifyHintMessage, DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import HintPill from './HintPill';

interface ISnapplifyHintPill {
  visible: boolean;
  onClose: () => void;
  enterDelay?: number;
}

const SnapplifyHintPill: FC<ISnapplifyHintPill> = ({
  visible,
  onClose,
  enterDelay = 0,
}) => {
  const { language } = useContext(LanguageContext);

  const resolvedLanguage = useMemo(
    () => (LONG_COPY.SnapplifyHint[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );

  const message = useMemo(
    () => composeSnapplifyHintMessage(resolvedLanguage),
    [resolvedLanguage],
  );

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={resolvedLanguage}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default SnapplifyHintPill;
