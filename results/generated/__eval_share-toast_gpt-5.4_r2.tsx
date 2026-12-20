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

const ENTER_DURATION = 220;
const EXIT_DURATION = 200;
const VERTICAL_OFFSET = 8;
const TOP_GAP = 8;

/**
 * Mount this near the app root so it stays above scrollable content and outside
 * the ViewShot tree used for share-image capture.
 */
const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [shouldRender, setShouldRender] = useState(visible);
  const animation = useRef(new Animated.Value(visible ? 1 : 0)).current;

  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(language),
    [language],
  );

  const message = useMemo(() => {
    return (
      LONG_COPY.ShareToast[language] ??
      LONG_COPY.ShareToast[DEFAULT_LANGUAGE]
    );
  }, [language]);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
    }
  }, [visible]);

  useEffect(() => {
    if (!shouldRender) {
      return;
    }

    const timing = Animated.timing(animation, {
      toValue: visible ? 1 : 0,
      duration: visible ? ENTER_DURATION : EXIT_DURATION,
      useNativeDriver: true,
    });

    timing.start(({ finished }) => {
      if (finished && !visible) {
        setShouldRender(false);
      }
    });

    return () => {
      timing.stop();
    };
  }, [animation, shouldRender, visible]);

  const translateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [VERTICAL_OFFSET, 0],
  });

  if (!shouldRender) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { top: insets.top + TOP_GAP }]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toast,
          {
            opacity: animation,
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
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '92%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'white',
    backgroundColor: '#FFF7DC',
  },
  icon: {
    fontSize: 18,
    marginRight: 8,
  },
  message: {
    color: 'black',
    textAlign: 'center',
  },
});

export default ShareToast;
