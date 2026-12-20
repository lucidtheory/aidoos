import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  /** When false the component renders nothing. */
  visible: boolean;
}

const LINE_HEIGHT_MULTIPLIER = 1.4;

/**
 * Non-blocking tip pill anchored top-center over the verse image,
 * hinting that the offset arrows support hold-to-repeat.
 */
const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);

  const textStyle = useMemo(() => {
    const { fontFamily, fontSize } = getDayStampStyleForLanguage(language);
    return {
      fontFamily,
      fontSize,
      lineHeight: Math.round(fontSize * LINE_HEIGHT_MULTIPLIER),
    };
  }, [language]);

  if (!visible) {
    return null;
  }

  const copyLanguage = LONG_COPY.ArrowToolTip[language] != null
    ? language
    : DEFAULT_LANGUAGE;
  const copy = LONG_COPY.ArrowToolTip[copyLanguage];

  return (
    <View pointerEvents="none" style={styles.container}>
      <View pointerEvents="none" style={styles.pill}>
        <Text style={[styles.text, textStyle]}>{`💡 ${copy}`}</Text>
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
  },
  pill: {
    maxWidth: '90%',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  text: {
    color: 'white',
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default OffsetRepeatHintPill;
