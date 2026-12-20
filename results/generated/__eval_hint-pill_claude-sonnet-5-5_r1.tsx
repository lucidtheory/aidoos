import { FC, useCallback, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';
import { DEFAULT_LANGUAGE, LANGUAGE_MAP } from '../utils/language';

interface IHintPill {
  /** Localized tip text shown after the light-bulb icon. */
  message: string;
  /** Language index used to pick the message font. */
  language: number;
  /** When provided, a ✕ close button is rendered and is the only touchable part of the pill. */
  onClose?: () => void;
}

const hitSlop = { top: 12, bottom: 12, left: 12, right: 12 };
const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

const PILL_BG = 'rgba(0,0,0,0.72)';
const FONT_SCALE = 0.8;
const MIN_FONT_SIZE = 12;

const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const safeLanguage = LANGUAGE_MAP[language] != null ? language : DEFAULT_LANGUAGE;

  const { fontFamily, fontSize, lineHeight } = useMemo(() => {
    const { copy } = getActionSheetStylesForLanguage(safeLanguage, '');
    const scaledSize = Math.max(MIN_FONT_SIZE, Math.round(copy.fontSize * FONT_SCALE));
    const ratio = scaledSize / copy.fontSize;
    return {
      fontFamily: copy.fontFamily,
      fontSize: scaledSize,
      lineHeight: Math.round(copy.lineHeight * ratio),
    };
  }, [safeLanguage]);

  const handleClose = useCallback(() => {
    ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
    onClose?.();
  }, [onClose]);

  return (
    <View style={styles.container} pointerEvents="box-none">
      <View style={styles.pill} pointerEvents="box-none">
        <View style={styles.content} pointerEvents="none">
          <Text style={styles.icon}>💡</Text>
          <Text
            style={[
              styles.message,
              {
                fontFamily,
                fontSize,
                lineHeight,
              },
            ]}
          >
            {message}
          </Text>
        </View>
        {onClose ? (
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            hitSlop={hitSlop}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Text style={styles.closeGlyph}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PILL_BG,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxWidth: '100%',
  },
  content: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  message: {
    flexShrink: 1,
    color: 'white',
    includeFontPadding: false,
  },
  closeButton: {
    marginLeft: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeGlyph: {
    color: 'white',
    fontSize: 14,
    lineHeight: 16,
  },
});

export default HintPill;
