import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  visible: boolean;
}

/**
 * Non-blocking tip pill shown top-center over the verse image to teach
 * the hold-to-repeat behaviour of the offset arrows. All touches pass through.
 */
const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);
  const copyLanguage = LONG_COPY.ArrowToolTip[language] != null ? language : DEFAULT_LANGUAGE;
  const copy = LONG_COPY.ArrowToolTip[copyLanguage];
  const { fontFamily, fontSize } = useMemo(
    () => getDayStampStyleForLanguage(language),
    [language],
  );

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents={'none'} style={styles.container}>
      <View style={styles.pill}>
        <Text
          style={[
            styles.text,
            {
              fontFamily,
              fontSize,
              lineHeight: Math.round(fontSize * 1.4),
            },
          ]}
        >
          {copy}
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
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    color: 'white',
    textAlign: 'center',
    includeFontPadding: false,
  },
});

export default OffsetRepeatHintPill;
