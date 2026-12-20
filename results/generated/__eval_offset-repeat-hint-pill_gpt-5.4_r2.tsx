import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  visible: boolean;
}

const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);

  const label = useMemo(() => {
    const languageToUse = LONG_COPY.ArrowToolTip[language] != null
      ? language
      : DEFAULT_LANGUAGE;

    return `💡 ${LONG_COPY.ArrowToolTip[languageToUse]}`;
  }, [language]);

  const { fontFamily, fontSize } = useMemo(
    () => getDayStampStyleForLanguage(language),
    [language],
  );

  const lineHeight = useMemo(() => Math.round(fontSize * 1.4), [fontSize]);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.pill}>
        <Text
          style={[
            styles.label,
            {
              fontFamily,
              fontSize,
              lineHeight,
            },
          ]}
        >
          {label}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  pill: {
    maxWidth: '88%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  label: {
    color: 'white',
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default OffsetRepeatHintPill;
