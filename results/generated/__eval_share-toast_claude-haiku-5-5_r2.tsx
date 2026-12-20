import {FC, useEffect, useMemo, useRef, useState} from 'react';
import {Animated, StyleSheet, Text as RNText, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Text} from '../ui/Text';
import {DEFAULT_LANGUAGE, LONG_COPY} from '../utils/language';
import {getButtonStyleForLanguage} from '../utils/style';

interface IShareToast {
  visible: boolean;
  language: number;
}

const FADE_IN_MS = 220;
const FADE_OUT_MS = 200;
const RISE_PX = 8;
const TOP_GAP = 8;

/** Top-anchored confirmation toast. Keep it outside the ViewShot used for share capture. */
const ShareToast: FC<IShareToast> = ({visible, language}) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState<boolean>(visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) setMounted(true);
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: visible ? FADE_IN_MS : FADE_OUT_MS,
      useNativeDriver: true,
    }).start(({finished}) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, progress]);

  const {fontFamily, fontSize} = useMemo(() => getButtonStyleForLanguage(language), [language]);
  const copy = LONG_COPY.ShareToast;
  const message = copy[language] != null ? copy[language] : copy[DEFAULT_LANGUAGE];

  // Rises from below (+RISE_PX) into place on enter; sinks back down on exit.
  const translateY = progress.interpolate({inputRange: [0, 1], outputRange: [RISE_PX, 0]});

  if (!mounted) return null;

  return (
    <View pointerEvents="box-none" style={[styles.container, {top: insets.top + TOP_GAP}]}>
      <Animated.View style={[styles.toast, {opacity: progress, transform: [{translateY}]}]}>
        <RNText style={styles.icon}>📎</RNText>
        <Text style={[styles.message, {fontFamily, fontSize}]}>{message}</Text>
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
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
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
