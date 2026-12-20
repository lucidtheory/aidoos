import { FC, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View, type TextStyle } from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  onClose?: () => void;
}

const CLOSE_HIT_SLOP = {
  top: 12,
  bottom: 12,
  left: 12,
  right: 12,
};

const COPY_SCALE = 0.8;
const MIN_FONT_SIZE = 16;
const MIN_LINE_HEIGHT_GAP = 2;

const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const copyStyle = useMemo(
    () => getActionSheetStylesForLanguage(language, message).copy,
    [language, message],
  );

  const scaledFontSize = useMemo(
    () => Math.max(MIN_FONT_SIZE, Math.round(copyStyle.fontSize * COPY_SCALE)),
    [copyStyle.fontSize],
  );

  const scaledLineHeight = useMemo(
    () =>
      Math.max(
        scaledFontSize + MIN_LINE_HEIGHT_GAP,
        Math.round(copyStyle.lineHeight * COPY_SCALE),
      ),
    [copyStyle.lineHeight, scaledFontSize],
  );

  const messageTextStyle = useMemo<TextStyle>(
    () => ({
      fontFamily: copyStyle.fontFamily,
      fontSize: scaledFontSize,
      lineHeight: scaledLineHeight,
    }),
    [copyStyle.fontFamily, scaledFontSize, scaledLineHeight],
  );

  const iconTextStyle = useMemo<TextStyle>(
    () => ({
      fontSize: scaledFontSize,
      lineHeight: scaledLineHeight,
    }),
    [scaledFontSize, scaledLineHeight],
  );

  return (
    <View pointerEvents="box-none" style={styles.container}>
      <View
        pointerEvents="box-none"
        style={[styles.pill, onClose ? styles.pillWithClose : null]}
      >
        <View pointerEvents="none" style={styles.messageRow}>
          <Text style={[styles.icon, iconTextStyle]}>💡</Text>
          <Text style={[styles.message, messageTextStyle]}>{message}</Text>
        </View>

        {onClose ? (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.75}
            hitSlop={CLOSE_HIT_SLOP}
            onPress={onClose}
            style={styles.closeButton}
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
    alignSelf: 'center',
  },
  pill: {
    position: 'relative',
    maxWidth: '92%',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  pillWithClose: {
    paddingRight: 40,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  icon: {
    color: 'white',
    marginRight: 8,
  },
  message: {
    color: 'white',
    flexShrink: 1,
  },
  closeButton: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  closeGlyph: {
    color: 'white',
    fontSize: 18,
    lineHeight: 18,
  },
});

export default HintPill;
