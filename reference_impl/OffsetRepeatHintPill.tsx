import { FC, useContext, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

const HINT_ICON = '💡';

interface IOffsetRepeatHintPill {
  visible: boolean;
}

/**
 * Non-blocking pill over the verse image (top center). Uses pointerEvents="none"
 * so taps and long-presses pass through to content below.
 */
const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);

  const { fontFamily, fontSize } = useMemo(
    () => getDayStampStyleForLanguage(language),
    [language],
  );

  const hintLanguage = useMemo(() => {
    return LONG_COPY.ArrowToolTip[language] != null ? language : DEFAULT_LANGUAGE;
  }, [language]);

  const message = LONG_COPY.ArrowToolTip[hintLanguage];
  const lineHeight = Math.round(fontSize * 1.4);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.anchor} pointerEvents="none">
      <View style={styles.pill}>
        <Text
          style={[
            styles.label,
            { fontFamily, fontSize, lineHeight },
          ]}>
          <Text>{HINT_ICON}</Text>
          {' '}
          {message}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    zIndex: 10,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pill: {
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    maxWidth: '92%',
  },
  label: {
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.15,
  },
});

export default OffsetRepeatHintPill;
