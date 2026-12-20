import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  visible: boolean;
}

/** Non-blocking top-center tip pill shown over the verse image to advertise hold-to-repeat arrows. */
const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);
  const { fontFamily, fontSize } = useMemo(() => getDayStampStyleForLanguage(language), [language]);
  const lineHeight = useMemo(() => Math.round(fontSize * 1.4), [fontSize]);
  const text = LONG_COPY.ArrowToolTip[language] ?? LONG_COPY.ArrowToolTip[DEFAULT_LANGUAGE];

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
    zIndex: 1,
  },
  pill: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    color: 'white',
    textAlign: 'center',
  },
});

export default OffsetRepeatHintPill;
