import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui/Text';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getButtonStyleForLanguage } from '../utils/style';

interface IShareToast {
  visible: boolean;
  language: number;
}

const ENTER_DURATION = 220;
const EXIT_DURATION = 200;
const RISE_DISTANCE = 8;
const TOP_MARGIN = 10;

/**
 * Confirms the app link was copied before the iOS share sheet opens.
 * Anchored to the top (the share sheet covers the bottom half). Must be
 * rendered outside the ViewShot that the shared image is captured from.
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
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
      enter.start();
      return () => enter.stop();
    }
    const exit = Animated.timing(progress, {
      toValue: 0,
      duration: EXIT_DURATION,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    exit.start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
    return () => exit.stop();
  }, [visible, progress]);

  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(LONG_COPY.ShareToast[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );

  const message = LONG_COPY.ShareToast[language] ?? LONG_COPY.ShareToast[DEFAULT_LANGUAGE];

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [RISE_DISTANCE, 0],
  });

  if (!mounted) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { top: insets.top + TOP_MARGIN }]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pill,
          {
            opacity: progress,
            transform: [{ translateY }],
          },
        ]}
      >
        <Text style={styles.icon}>📎</Text>
        <Text style={[styles.message, { fontFamily, fontSize }]}>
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
    zIndex: 100,
    elevation: 100,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8DC',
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
    flexShrink: 1,
    includeFontPadding: false,
  },
});

export default ShareToast;
