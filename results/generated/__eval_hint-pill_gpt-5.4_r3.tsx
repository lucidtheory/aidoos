import { FC, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View, Text as RNText } from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  onClose?: () => void;
}

const CLOSE_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };
const MESSAGE_SCALE = 0.8;
const MIN_MESSAGE_FONT_SIZE = 14;
const MIN_MESSAGE_LINE_HEIGHT = 18;

const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const copyStyle = useMemo(
    () => getActionSheetStylesForLanguage(language, message).copy,
    [language, message],
  );

  const messageFontSize = Math.max(
    MIN_MESSAGE_FONT_SIZE,
    Math.round(copyStyle.fontSize * MESSAGE_SCALE),
  );
  const messageLineHeight = Math.max(
    MIN_MESSAGE_LINE_HEIGHT,
    Math.round(copyStyle.lineHeight * MESSAGE_SCALE),
  );

  return (
    <View pointerEvents="box-none" style={styles.root}>
      <View
        pointerEvents="none"
        style={[
          styles.pill,
          onClose ? styles.pillWithClosePadding : null,
        ]}
      >
        <Text style={styles.icon}>💡</Text>
        <Text
          style={[
            styles.message,
            {
              fontFamily: copyStyle.fontFamily,
              fontSize: messageFontSize,
              lineHeight: messageLineHeight,
            },
          ]}
        >
          {message}
        </Text>
      </View>

      {onClose ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Close hint"
          hitSlop={CLOSE_HIT_SLOP}
          onPress={onClose}
          style={styles.closeButton}
        >
          <RNText
            allowFontScaling={false}
            maxFontSizeMultiplier={1}
            style={styles.closeGlyph}
          >
            ✕
          </RNText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    maxWidth: '100%',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 9999,
    paddingLeft: 12,
    paddingRight: 14,
    paddingVertical: 10,
    minHeight: 40,
  },
  pillWithClosePadding: {
    paddingRight: 36,
  },
  icon: {
    color: 'white',
    fontSize: 16,
    lineHeight: 18,
    marginRight: 8,
  },
  message: {
    color: 'white',
    flexShrink: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 10,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeGlyph: {
    color: 'white',
    fontSize: 15,
    lineHeight: 15,
  },
});

export default HintPill;
