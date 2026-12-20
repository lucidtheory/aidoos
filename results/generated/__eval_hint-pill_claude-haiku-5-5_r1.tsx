import { FC, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  onClose?: () => void;
}

const MESSAGE_SCALE = 0.8;
const MIN_MESSAGE_FONT_SIZE = 12;
const MIN_MESSAGE_LINE_HEIGHT = 16;
const closeHitSlop = { top: 12, bottom: 12, left: 12, right: 12 };

/** One-time overlay tip. Touch pass-through except the optional close button. */
const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const copy = useMemo(
    () => getActionSheetStylesForLanguage(language, message).copy,
    [language, message],
  );
  const fontSize = Math.max(MIN_MESSAGE_FONT_SIZE, Math.round(copy.fontSize * MESSAGE_SCALE));
  const lineHeight = Math.max(MIN_MESSAGE_LINE_HEIGHT, Math.round(copy.lineHeight * MESSAGE_SCALE));

  return (
    <View pointerEvents={'box-none'} style={styles.container}>
      <View pointerEvents={'box-none'} style={styles.pill}>
        <Text style={styles.icon}>💡</Text>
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
        {onClose ? (
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={closeHitSlop}
          >
            <Text style={styles.closeText}>✕</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderRadius: 9999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  message: {
    color: 'white',
    flexShrink: 1,
    textAlign: 'center',
  },
  closeButton: {
    marginLeft: 10,
    paddingHorizontal: 4,
  },
  closeText: {
    color: 'white',
    fontSize: 16,
  },
});

export default HintPill;
