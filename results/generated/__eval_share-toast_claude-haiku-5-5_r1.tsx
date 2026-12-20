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
const RISE_PX = 8;
const TOAST_TOP_GAP = 12;
const TOAST_BG = '#FFF8E1';

/**
 * Top-anchored share confirmation. Must be rendered OUTSIDE the ViewShot that
 * captures the shared image, or the toast will be baked into the export.
 */
const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: visible ? ENTER_DURATION_MS : EXIT_DURATION_MS,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) {
        setMounted(false);
      }
    });
    return () => animation.stop();
  }, [visible, progress]);

  const copyLanguage = LONG_COPY.ShareToast[language] != null ? language : DEFAULT_LANGUAGE;
  const message = LONG_COPY.ShareToast[copyLanguage];
  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(copyLanguage),
    [copyLanguage],
  );

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [RISE_PX, 0],
  });

  if (!mounted) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.overlay, { top: insets.top + TOAST_TOP_GAP }]}
    >
      <Animated.View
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
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: TOAST_BG,
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  icon: {
    fontSize: 18,
    marginRight: 8,
  },
  message: {
    color: 'black',
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default ShareToast;
