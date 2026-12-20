import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui/Text';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getButtonStyleForLanguage } from '../utils/style';

interface IShareToast {
  /** Whether the toast should be shown. Setting false fades it out, then unmounts. */
  visible: boolean;
  /** Language index used for copy and font selection. */
  language: number;
}

const ENTER_DURATION = 220;
const EXIT_DURATION = 200;
const RISE_DISTANCE = 8;
const TOP_GAP = 10;
const CREAM_BG = '#FFF8E1';

/**
 * Toast confirming the app link was copied before the iOS share sheet opens.
 * Must be rendered outside the ViewShot used to capture the shared image.
 */
const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      const enter = Animated.timing(progress, {
        toValue: 1,
        duration: ENTER_DURATION,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });
      enter.start();
      return () => enter.stop();
    }
    const exit = Animated.timing(progress, {
      toValue: 0,
      duration: EXIT_DURATION,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    exit.start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
    return () => exit.stop();
  }, [visible, progress]);

  const copyLanguage = LONG_COPY.ShareToast?.[language] != null ? language : DEFAULT_LANGUAGE;
  const message = LONG_COPY.ShareToast?.[copyLanguage] ?? '';

  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(language),
    [language],
  );

  const animatedStyle = useMemo(
    () => ({
      opacity: progress,
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [RISE_DISTANCE, 0],
          }),
        },
      ],
    }),
    [progress],
  );

  if (!mounted) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { top: insets.top + TOP_GAP }]}
    >
      <Animated.View pointerEvents="none" style={[styles.pill, animatedStyle]}>
        <Text style={styles.icon}>📎</Text>
        <Text style={[styles.message, { fontFamily, fontSize }]}>{message}</Text>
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
    elevation: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CREAM_BG,
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    maxWidth: '90%',
  },
  icon: {
    fontSize: 20,
    marginRight: 8,
  },
  message: {
    color: 'black',
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default ShareToast;
