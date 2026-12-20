import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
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
const TOP_GAP = 10;

/**
 * Top-anchored toast confirming the app link was copied before the iOS share sheet opens.
 * Render outside the ViewShot used for the shared image.
 */
const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(language),
    [language],
  );

  const copyTable = LONG_COPY.ShareToast;
  const message = copyTable[language] ?? copyTable[DEFAULT_LANGUAGE];

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: ENTER_DURATION,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: EXIT_DURATION,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setMounted(false);
        }
      });
    }
  }, [visible, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-RISE_DISTANCE, 0],
  });

  if (!mounted) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.container,
        {
          top: insets.top + TOP_GAP,
          opacity: progress,
          transform: [{ translateY }],
        },
      ]}
    >
      <Animated.View style={styles.pill}>
        <Text style={styles.icon}>📎</Text>
        <Text style={[styles.message, { fontFamily, fontSize }]}>
          {message}
        </Text>
      </Animated.View>
    </Animated.View>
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
    backgroundColor: '#FFF8E1',
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    maxWidth: '90%',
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
