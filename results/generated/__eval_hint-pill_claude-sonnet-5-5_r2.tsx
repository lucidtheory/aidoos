import { FC, useCallback, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  /** When provided, a ✕ close button is rendered; otherwise the pill is fully touch pass-through. */
  onClose?: () => void;
}

const PILL_BG = 'rgba(0,0,0,0.72)';
const FONT_SCALE = 0.8;
const MIN_FONT_SIZE = 12;
const closeHitSlop = { top: 12, bottom: 12, left: 12, right: 12 };

const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const { fontFamily, fontSize, lineHeight } = useMemo(() => {
    const { copy } = getActionSheetStylesForLanguage(language, message);
    const scaledSize = Math.max(MIN_FONT_SIZE, Math.round(copy.fontSize * FONT_SCALE));
    return {
      fontFamily: copy.fontFamily,
      fontSize: scaledSize,
      lineHeight: Math.round(copy.lineHeight * (scaledSize / copy.fontSize)),
    };
  }, [language, message]);

  const handleClose = useCallback(() => {
    ReactNativeHapticFeedback.trigger('impactMedium', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
    onClose?.();
  }, [onClose]);

  return (
    <View style={styles.wrap} pointerEvents="box-none">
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
            onPress={handleClose}
            hitSlop={closeHitSlop}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    maxWidth: '100%',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PILL_BG,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  content: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    includeFontPadding: false,
  },
  message: {
    flexShrink: 1,
    color: 'white',
  },
  closeButton: {
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: 'white',
    fontSize: 14,
    includeFontPadding: false,
  },
});

export default HintPill;
