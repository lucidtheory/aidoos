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

  const { copy, fontFamily, fontSize, lineHeight } = useMemo(() => {
    const copyLanguage = LONG_COPY.ArrowToolTip[language] != null
      ? language
      : DEFAULT_LANGUAGE;
    const dayStampStyle = getDayStampStyleForLanguage(language);

    return {
      copy: LONG_COPY.ArrowToolTip[copyLanguage],
      fontFamily: dayStampStyle.fontFamily,
      fontSize: dayStampStyle.fontSize,
      lineHeight: Math.round(dayStampStyle.fontSize * 1.4),
    };
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.container}>
      <View pointerEvents="none" style={styles.pill}>
        <Text
          style={[
            styles.copy,
            {
              fontFamily,
              fontSize,
              lineHeight,
            },
          ]}
        >
          {`💡 ${copy}`}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  pill: {
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: '88%',
  },
  copy: {
    color: 'white',
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default OffsetRepeatHintPill;
