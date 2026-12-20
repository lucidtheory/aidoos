import { FC } from 'react';
import { StyleSheet, Text as RNText, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

const HINT_ICON = '💡';
/** Same basis as action-sheet body copy (WidgetExplainer), scaled down. */
const HINT_FONT_SCALE = 0.8;

interface IHintPill {
  message: string;
  /** Language index used only to pick the copy's font. */
  language: number;
  onClose?: () => void;
}

/**
 * The dark translucent hint pill (💡 + message) shared by the offset-nav tip and the
 * widget onboarding tip. Pass-through everywhere (box-none) except an optional ✕.
 */
const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const { copy } = getActionSheetStylesForLanguage(language, message);
  const fontFamily = copy.fontFamily;
  const fontSize = Math.max(12, Math.round(copy.fontSize * HINT_FONT_SCALE));

  return (
    <View style={styles.pill} pointerEvents="box-none">
      <Text
        style={[styles.label, { fontFamily, fontSize }]}>
        <Text>{HINT_ICON}</Text>
        {' '}
        {message}
      </Text>
      {onClose != null && (
        <TouchableOpacity onPress={onClose} hitSlop={10} style={styles.close}>
          <RNText style={styles.closeIcon}>✕</RNText>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    maxWidth: '92%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.15,
    flexShrink: 1,
  },
  close: {
    paddingLeft: 10,
    paddingVertical: 2,
  },
  closeIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default HintPill;
