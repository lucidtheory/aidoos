import { FC, useMemo } from 'react';
import {
  StyleSheet,
  Text as RNText,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from '../ui/Text';
import { getActionSheetStylesForLanguage } from '../utils/style';

interface IHintPill {
  message: string;
  language: number;
  onClose?: () => void;
}

const MESSAGE_SCALE = 0.8;
const MIN_MESSAGE_FONT_SIZE = 14;
const MIN_LINE_HEIGHT_OFFSET = 4;
const closeHitSlop = { top: 10, bottom: 10, left: 10, right: 10 };

const HintPill: FC<IHintPill> = ({ message, language, onClose }) => {
  const textStyle = useMemo(() => {
    const { copy } = getActionSheetStylesForLanguage(language, message);
    const fontSize = Math.max(
      MIN_MESSAGE_FONT_SIZE,
      Math.round(copy.fontSize * MESSAGE_SCALE),
    );
    const lineHeight = Math.max(
      fontSize + MIN_LINE_HEIGHT_OFFSET,
      Math.round(copy.lineHeight * MESSAGE_SCALE),
    );

    return {
      fontFamily: copy.fontFamily,
      fontSize,
      lineHeight,
    };
  }, [language, message]);

  return (
    <View pointerEvents="box-none" style={styles.outer}>
      <View pointerEvents="box-none" style={styles.pill}>
        <View pointerEvents="none" style={styles.messageRow}>
          <RNText accessible={false} style={styles.icon}>
            💡
          </RNText>
          <Text style={[styles.message, textStyle]}>{message}</Text>
        </View>
        {onClose ? (
          <TouchableOpacity
            hitSlop={closeHitSlop}
            onPress={onClose}
            style={styles.closeButton}
          >
            <RNText accessible={false} style={styles.closeGlyph}>
              ✕
            </RNText>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    alignSelf: 'stretch',
  },
  pill: {
    alignSelf: 'center',
    maxWidth: '92%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: 'rgba(0,0,0,0.72)',
  },
  messageRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    lineHeight: 18,
    marginRight: 8,
  },
  message: {
    flexShrink: 1,
    color: 'white',
  },
  closeButton: {
    marginLeft: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeGlyph: {
    color: 'white',
    fontSize: 16,
    lineHeight: 16,
  },
});

export default HintPill;
