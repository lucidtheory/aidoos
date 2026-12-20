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

const SnapplifyHintPill: FC<ISnapplifyHintPill> = ({
  visible,
  onClose,
  enterDelay,
}) => {
  const { language } = useContext(LanguageContext);

  const pillLanguage = useMemo(
    () =>
      LONG_COPY.SnapplifyHint[language] != null
        ? language
        : DEFAULT_LANGUAGE,
    [language],
  );

  const message = useMemo(
    () => composeSnapplifyHintMessage(pillLanguage),
    [pillLanguage],
  );

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={pillLanguage}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default SnapplifyHintPill;
