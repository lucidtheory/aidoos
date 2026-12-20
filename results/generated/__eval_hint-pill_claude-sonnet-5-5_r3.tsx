import { FC, useCallback, useMemo } from 'react';
import { StyleSheet, Text as RNText, TouchableOpacity, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  /** When provided, a ✕ button is rendered and is the only touchable part of the pill. */
  onClose?: () => void;
}

const HINT_SCALE = 0.8;
const MIN_FONT_SIZE = 12;
const MIN_LINE_HEIGHT = 16;
const MAX_SIZING_LENGTH = 100;
const closeHitSlop = { top: 12, bottom: 12, left: 12, right: 12 };

/**
 * Dark translucent one-time tip pill. Pass-through for touches except the optional close button.
 */
const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const { fontFamily, fontSize, lineHeight } = useMemo(() => {
    const { copy } = getActionSheetStylesForLanguage(
      language,
      message.slice(0, MAX_SIZING_LENGTH),
    );
    return {
      fontFamily: copy.fontFamily,
      fontSize: Math.max(MIN_FONT_SIZE, Math.round(copy.fontSize * HINT_SCALE)),
      lineHeight: Math.max(MIN_LINE_HEIGHT, Math.round(copy.lineHeight * HINT_SCALE)),
    };
  }, [language, message]);

  const handleClose = useCallback(() => {
    ReactNativeHapticFeedback.trigger('impactLight', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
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
          <View pointerEvents="auto">
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              hitSlop={closeHitSlop}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <RNText style={styles.closeText}>✕</RNText>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    color: 'white',
  },
  message: {
    color: 'white',
    flexShrink: 1,
  },
  closeButton: {
    marginLeft: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: 'white',
    fontSize: 14,
  },
});

export default HintPill;
