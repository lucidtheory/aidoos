import { FC, useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  /** Optional: when provided, renders a close button. */
  onClose?: () => void;
}

const TEXT_SCALE = 0.8;
const MIN_FONT_SIZE = 12;
const closeHitSlop = {top: 12, bottom: 12, left: 12, right: 12};

const HintPill: FC<IHintPill> = ({message, language, onClose}) => {
  const {copy} = useMemo(
    () => getActionSheetStylesForLanguage(language, message),
    [language, message],
  );
  const fontSize = Math.max(MIN_FONT_SIZE, Math.round(copy.fontSize * TEXT_SCALE));
  const lineHeight = Math.max(fontSize, Math.round(copy.lineHeight * TEXT_SCALE));

  return (
    <View style={styles.pill} pointerEvents={'box-none'}>
      <View style={styles.content} pointerEvents={'none'}>
        <Text style={styles.icon}>{'💡'}</Text>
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
        <TouchableOpacity onPress={onClose} hitSlop={closeHitSlop} style={styles.close}>
          <Text style={styles.closeGlyph}>{'✕'}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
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
    marginRight: 8,
    fontSize: 16,
  },
  message: {
    color: 'white',
    textAlign: 'left',
    flexShrink: 1,
  },
  close: {
    marginLeft: 10,
    paddingHorizontal: 4,
  },
  closeGlyph: {
    color: 'white',
    fontSize: 16,
  },
});

export default HintPill;
