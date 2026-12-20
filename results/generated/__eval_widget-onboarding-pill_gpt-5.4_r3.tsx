import { FC, useContext, useMemo } from 'react';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';

interface IWidgetOnboardingHintPill {
  visible: boolean;
  onClose: () => void;
}

const WidgetOnboardingHintPill: FC<IWidgetOnboardingHintPill> = ({
  visible,
  onClose,
}) => {
  const { language } = useContext(LanguageContext);

  const message = useMemo(() => {
    const languageToUse = LONG_COPY.WidgetToolTip[language] != null
      ? language
      : DEFAULT_LANGUAGE;

    return LONG_COPY.WidgetToolTip[languageToUse];
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <HintPill
      message={message}
      language={language}
      onClose={onClose}
    />
  );
};

export default WidgetOnboardingHintPill;
