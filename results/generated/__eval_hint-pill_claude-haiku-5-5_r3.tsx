import { FC, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View, Text as RNText } from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  onClose?: () => void;
}

const TEXT_SCALE = 0.8;
const MIN_FONT_SIZE = 12;
const MIN_LINE_HEIGHT = 16;
const closeHitSlop = { top: 12, bottom: 12, left: 12, right: 12 };

/** One-time overlay tip pill. Touches pass through except for the optional close button. */
const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const copy = useMemo(
    () => getActionSheetStylesForLanguage(language, message).copy,
    [language, message],
  );
  const fontSize = Math.max(MIN_FONT_SIZE, Math.round(copy.fontSize * TEXT_SCALE));
  const lineHeight = Math.max(MIN_LINE_HEIGHT, Math.round(copy.lineHeight * TEXT_SCALE));

  return (
    <View style={styles.pill} pointerEvents='box-none'>
      <View style={styles.content} pointerEvents='none'>
        <RNText style={styles.icon}>💡</RNText>
        <Text
          style={[
            styles.message,
            {
              fontFamily: copy.fontFamily,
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
          onPress={onClose}
          hitSlop={closeHitSlop}
        >
          <RNText style={styles.closeText}>✕</RNText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 9999,
    paddingHorizontal: 14,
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
  },
  message: {
    color: 'white',
    flexShrink: 1,
  },
  closeButton: {
    marginLeft: 10,
    paddingLeft: 2,
  },
  closeText: {
    color: 'white',
    fontSize: 14,
  },
});

export default HintPill;
