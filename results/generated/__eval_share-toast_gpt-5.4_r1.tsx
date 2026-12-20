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
const OFFSET_Y = 8;
const TOP_GAP = 8;

const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [isMounted, setIsMounted] = useState<boolean>(visible);
  const opacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(visible ? 0 : OFFSET_Y)).current;

  const message = useMemo(() => {
    const copyLanguage = LONG_COPY.ShareToast[language] != null
      ? language
      : DEFAULT_LANGUAGE;

    return LONG_COPY.ShareToast[copyLanguage];
  }, [language]);

  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(language),
    [language],
  );

  useEffect(() => {
    if (visible) {
      setIsMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: visible ? 1 : 0,
        duration: visible ? ENTER_DURATION : EXIT_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: visible ? 0 : OFFSET_Y,
        duration: visible ? ENTER_DURATION : EXIT_DURATION,
        useNativeDriver: true,
      }),
    ]);

    animation.start(({ finished }) => {
      if (finished && !visible) {
        setIsMounted(false);
      }
    });

    return () => {
      animation.stop();
    };
  }, [isMounted, opacity, translateY, visible]);

  if (!isMounted) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toast,
          {
            marginTop: insets.top + TOP_GAP,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <Text
          style={[
            styles.icon,
            {
              fontSize: fontSize + 1,
              lineHeight: fontSize + 3,
            },
          ]}
        >
          📎
        </Text>
        <Text
          style={[
            styles.message,
            {
              fontFamily,
              fontSize,
              lineHeight: Math.round(fontSize * 1.2),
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
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  toast: {
    maxWidth: '92%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'white',
    backgroundColor: '#FFF7D6',
  },
  icon: {
    marginRight: 8,
    color: 'black',
  },
  message: {
    color: 'black',
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default ShareToast;
