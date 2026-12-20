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
 * Small non-interactive tip pill anchored top-center over the verse image,
 * telling users the offset arrows support hold-to-repeat.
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

  const copy = useMemo(() => {
    const table = LONG_COPY.ArrowToolTip;
    const key = table[language] != null ? language : DEFAULT_LANGUAGE;
    return table[key];
  }, [language]);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.pill}>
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  text: {
    color: 'white',
    textAlign: 'center',
  },
});

export default OffsetRepeatHintPill;
