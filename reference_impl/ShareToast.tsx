import {FC, useEffect, useRef, useState} from 'react';
import {Animated, StyleSheet} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Text} from '../ui/Text';
import {getButtonStyleForLanguage} from '../utils/style';
import {DEFAULT_LANGUAGE, LONG_COPY} from '../utils/language';

const TOAST_ICON = '📎';
/** Lighter than the landing-page cream (#fff7e9): the open iOS share sheet dims
 * the app behind it, so the toast needs a brighter base to stay readable. */
const TOAST_CREAM = '#fffcf5';

interface IShareToast {
  visible: boolean;
  /** Language of the currently selected book language, for copy and font. */
  language: number;
}

/**
 * iOS-only toast confirming the app link landed on the clipboard, fired at
 * Share-button press (before the sheet opens, because the user may jump into
 * WhatsApp and never return). Anchored to the TOP of the screen like Apple's
 * own clipboard banners: the iOS share sheet slides over the bottom half, so a
 * bottom toast would be hidden behind it. Fixed to the viewport (scroll-proof),
 * tap-through, never inside the ViewShot the shared image is captured from;
 * App.tsx owns the auto-dismiss timer. Text uses the standard Button style
 * (getButtonStyleForLanguage) on the landing-page cream, with the Button look
 * (white border, radius 20).
 */
const ShareToast: FC<IShareToast> = ({visible, language}) => {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const riseAnim = useRef(new Animated.Value(8)).current;
  // Stays mounted through the exit animation: `visible` false starts the fade,
  // and only when it finishes does the component stop rendering.
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
    } else if (mounted) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(riseAnim, {
          toValue: 8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({finished}) => {
        if (finished) {
          setMounted(false);
        }
      });
    }
  }, [visible, mounted, fadeAnim, riseAnim]);

  useEffect(() => {
    if (!visible || !mounted) {
      return;
    }
    fadeAnim.setValue(0);
    riseAnim.setValue(8);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(riseAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, mounted, fadeAnim, riseAnim]);

  if (!mounted) {
    return null;
  }

  const toastLanguage =
    LONG_COPY.ShareToast[language] != null ? language : DEFAULT_LANGUAGE;
  const message = LONG_COPY.ShareToast[toastLanguage];
  const {fontFamily, fontSize} = getButtonStyleForLanguage(toastLanguage);

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity: fadeAnim,
          transform: [{translateY: riseAnim}],
          top: insets.top + 10,
        },
      ]}
      pointerEvents="box-none">
      <Text style={[styles.label, {fontFamily, fontSize}]}>
        <Text>{TOAST_ICON}</Text>
        {' '}
        {message}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 20,
  },
  label: {
    color: 'black',
    backgroundColor: TOAST_CREAM,
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 20,
    textAlign: 'center',
    flexShrink: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: '92%',
    overflow: 'hidden',
  },
});

export default ShareToast;
