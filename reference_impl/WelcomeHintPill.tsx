import { FC, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated } from 'react-native';
import LanguageContext from '../context/language/LanguageContext';
import HintPill from './HintPill';
import { DEFAULT_LANGUAGE, LONG_COPY, SHARE_APP_NAMES } from '../utils/language';

const WAVE_ICON = '👋';
const ENTER_MS = 250;
const EXIT_MS = 450;
const SLIDE_PX = 12;

type Phase = 'hidden' | 'in' | 'out';

interface IWelcomeHintPill {
  visible: boolean;
}

/**
 * First-open greeting shown while the language picker is up for the very
 * first time. Non-exitable (no ✕); when the picker closes it slides up and
 * fades out (mirroring how the usage tips slide in), then unmounts when the
 * exit hold expires.
 *
 * Phase machine, timers only: an earlier version drove the mounted flag from
 * an Animated completion callback, and a stale fade-to-zero callback from the
 * pre-visible phase stomped it back to false right after the welcome appeared
 * (the "invisible welcome" bug, Sep 29). Animations here never write state.
 */
const WelcomeHintPill: FC<IWelcomeHintPill> = ({ visible }) => {
  const { language } = useContext(LanguageContext);
  const [phase, setPhase] = useState<Phase>(visible ? 'in' : 'hidden');
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) {
      setPhase('in');
    } else {
      // Schedule the exit only from a visible phase; the guard inside the
      // updater keeps a pre-first-open mount from ever starting one.
      setPhase(prev => (prev === 'in' ? 'out' : prev));
    }
  }, [visible]);

  useEffect(() => {
    if (visible || phase !== 'out') {
      return;
    }
    const timer = setTimeout(() => setPhase('hidden'), EXIT_MS + 150);
    return () => clearTimeout(timer);
  }, [visible, phase]);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: phase === 'in' ? 1 : 0,
      duration: phase === 'in' ? ENTER_MS : EXIT_MS,
      useNativeDriver: true,
    }).start();
  }, [phase, progress]);

  const hintLanguage = useMemo(
    () => (LONG_COPY.WelcomeHint[language] != null ? language : DEFAULT_LANGUAGE),
    [language],
  );

  const message = useMemo(() => {
    const copy = LONG_COPY.WelcomeHint[hintLanguage];
    // Greet with the app's localized name; guards keep a raw token from ever
    // reaching the UI if a locale is ever missing its name.
    const appName =
      SHARE_APP_NAMES[language] ?? SHARE_APP_NAMES[DEFAULT_LANGUAGE];
    return copy.replace('{app}', appName).replace(/\{app\}/g, '');
  }, [hintLanguage, language]);

  if (phase === 'hidden') {
    return null;
  }

  // Enters rising from below; exits sliding up and away — the mirror of how
  // the three usage tips rise in beneath it.
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-SLIDE_PX, 0],
  });

  return (
    <Animated.View
      style={{ opacity: progress, transform: [{ translateY }] }}
      pointerEvents="box-none">
      <HintPill message={message} language={hintLanguage} icon={WAVE_ICON} enterDelay={0} />
    </Animated.View>
  );
};

export default WelcomeHintPill;
