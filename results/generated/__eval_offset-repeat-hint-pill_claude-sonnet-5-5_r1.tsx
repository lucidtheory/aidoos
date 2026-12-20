import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  /** When false, nothing is rendered. */
  visible: boolean;
}

const LINE_HEIGHT_MULTIPLIER = 1.4;

/**
 * Non-blocking pill anchored top-center over the verse image that tells
 * first-time users the offset arrows support hold-to-repeat.
 */
const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);

  const text = useMemo(() => {
    const table = LONG_COPY.ArrowToolTip;
    return table[language] != null ? table[language] : table[DEFAULT_LANGUAGE];
  }, [language]);

  const { fontFamily, fontSize } = useMemo(
    () => getDayStampStyleForLanguage(language),
    [language],
  );
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_MULTIPLIER);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.pill}>
        <Text
          style={[
            styles.text,
            {
              fontFamily,
              fontSize,
              lineHeight,
            },
          ]}
        >
          {text}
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
  },
  pill: {
    maxWidth: '90%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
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
