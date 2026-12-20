import { FC, useContext, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import LanguageContext from '../context/language/LanguageContext';
import { Text } from '../ui/Text';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getDayStampStyleForLanguage } from '../utils/style';

interface IOffsetRepeatHintPill {
  visible: boolean;
}

const OffsetRepeatHintPill: FC<IOffsetRepeatHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);

  const copy = useMemo(() => {
    const localizedCopy = LONG_COPY.ArrowToolTip[language] != null
      ? LONG_COPY.ArrowToolTip[language]
      : LONG_COPY.ArrowToolTip[DEFAULT_LANGUAGE];

    return `💡 ${localizedCopy}`;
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
    maxWidth: '85%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  copy: {
    color: 'white',
    textAlign: 'center',
  },
});

export default OffsetRepeatHintPill;
