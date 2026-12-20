import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui/Text';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getButtonStyleForLanguage } from '../utils/style';

interface IShareToast {
  visible: boolean;
  language: number;
}

const ENTER_DURATION_MS = 220;
const EXIT_DURATION_MS = 200;
const RISE_DISTANCE = 8;

/** Top-anchored confirmation toast. Must render outside the ViewShot used for share capture. */
const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [exited, setExited] = useState(!visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) setExited(false);
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: visible ? ENTER_DURATION_MS : EXIT_DURATION_MS,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setExited(true);
    });
    return () => animation.stop();
  }, [visible, progress]);

  const { fontFamily, fontSize } = useMemo(() => getButtonStyleForLanguage(language), [language]);
  const copyLanguage = LONG_COPY.ShareToast[language] != null ? language : DEFAULT_LANGUAGE;
  const message = LONG_COPY.ShareToast[copyLanguage] ?? '';
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [RISE_DISTANCE, 0],
  });

  if (!visible && exited) return null;

  return (
    <View pointerEvents={'box-none'} style={[styles.container, { top: insets.top + 8 }]}>
      <Animated.View
        pointerEvents={'none'}
        style={[
          styles.pill,
          {
            opacity: progress,
            transform: [{ translateY }],
          },
        ]}
      >
        <Text style={styles.icon}>📎</Text>
        <Text
          style={[
            styles.message,
            {
              fontFamily,
              fontSize,
            },
          ]}
        >
          {message}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E7',
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  icon: {
    fontSize: 16,
    marginRight: 6,
  },
  message: {
    color: 'black',
    textAlign: 'center',
  },
});

export default ShareToast;
