import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  visible: boolean;
}

/** Non-blocking tip pill anchored top-center; all touches pass through. */
const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);
  const copyLanguage = LONG_COPY.ArrowToolTip[language] != null ? language : DEFAULT_LANGUAGE;
  const message = LONG_COPY.ArrowToolTip[copyLanguage];
  const { fontFamily, fontSize } = useMemo(() => getDayStampStyleForLanguage(language), [language]);
  const lineHeight = Math.round(fontSize * 1.4);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.wrap}>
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
          {message}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  pill: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    color: 'white',
    textAlign: 'center',
  },
});

export default OffsetRepeatHintPill;
