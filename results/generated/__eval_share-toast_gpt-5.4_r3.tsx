import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  StyleSheet,
  Text as RNText,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui/Text';
import { DEFAULT_LANGUAGE, LONG_COPY } from '../utils/language';
import { getButtonStyleForLanguage } from '../utils/style';

interface IShareToast {
  visible: boolean;
  language: number;
}

const ENTER_EXIT_OFFSET = 8;
const ENTER_DURATION = 220;
const EXIT_DURATION = 200;
const TOP_GAP = 8;

const ShareToast: FC<IShareToast> = ({ visible, language }) => {
  const insets = useSafeAreaInsets();
  const [shouldRender, setShouldRender] = useState<boolean>(visible);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(ENTER_EXIT_OFFSET)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  const { fontFamily, fontSize } = useMemo(
    () => getButtonStyleForLanguage(language),
    [language],
  );

  const message = useMemo(() => {
    const shareToastCopy = LONG_COPY.ShareToast;
    return shareToastCopy[language] != null
      ? shareToastCopy[language]
      : shareToastCopy[DEFAULT_LANGUAGE];
  }, [language]);

  const stopCurrentAnimation = useCallback(() => {
    animationRef.current?.stop();
  }, []);

  const animateTo = useCallback(
    (nextVisible: boolean) => {
      stopCurrentAnimation();

      animationRef.current = Animated.parallel([
        Animated.timing(opacity, {
          toValue: nextVisible ? 1 : 0,
          duration: nextVisible ? ENTER_DURATION : EXIT_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: nextVisible ? 0 : ENTER_EXIT_OFFSET,
          duration: nextVisible ? ENTER_DURATION : EXIT_DURATION,
          useNativeDriver: true,
        }),
      ]);

      animationRef.current.start(({ finished }) => {
        if (finished && !nextVisible) {
          setShouldRender(false);
        }
      });
    },
    [opacity, stopCurrentAnimation, translateY],
  );

  useEffect(() => {
    if (visible) {
      if (!shouldRender) {
        opacity.setValue(0);
        translateY.setValue(ENTER_EXIT_OFFSET);
        setShouldRender(true);
        return;
      }

      animateTo(true);
      return;
    }

    if (shouldRender) {
      animateTo(false);
    }
  }, [animateTo, opacity, shouldRender, translateY, visible]);

  useEffect(() => {
    return () => {
      stopCurrentAnimation();
    };
  }, [stopCurrentAnimation]);

  if (!shouldRender) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.root}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toastWrap,
          {
            top: insets.top + TOP_GAP,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={styles.toast}>
          <RNText
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={[styles.icon, { fontSize: fontSize + 1 }]}
          >
            📎
          </RNText>
          <Text
            style={[
              styles.message,
              {
                fontFamily,
                fontSize,
                lineHeight: fontSize + 6,
              },
            ]}
          >
            {message}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },
  toastWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  toast: {
    maxWidth: '94%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7D6',
    borderWidth: 2,
    borderColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: 'black',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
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
