import {FC, useContext} from 'react';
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
  enterDelay = 0,
}) => {
  const {language} = useContext(LanguageContext);
  if (!visible) {
    return null;
  }
  const copyLanguage = LONG_COPY.SnapplifyHint[language] != null ? language : DEFAULT_LANGUAGE;
  return (
    <HintPill
      message={composeSnapplifyHintMessage(copyLanguage)}
      language={copyLanguage}
      onClose={onClose}
      enterDelay={enterDelay}
    />
  );
};

export default SnapplifyHintPill;
