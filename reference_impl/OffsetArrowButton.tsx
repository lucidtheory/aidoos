import { FC, ReactNode } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { usePressRepeat } from '../hooks/usePressRepeat';

const hitSlop = { top: 30, left: 30, bottom: 30, right: 30 };

export type OffsetArrowButtonProps = {
  disabled: boolean;
  onTrigger: () => void;
  /** Only called for a completed short tap (counts toward triple-tap hint). */
  onShortTap?: () => void;
  flip?: boolean;
  textStyle: StyleProp<TextStyle>;
  children: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

/**
 * Navigation control with short tap + hold-to-repeat (slow then fast).
 */
const OffsetArrowButton: FC<OffsetArrowButtonProps> = ({
  disabled,
  onTrigger,
  onShortTap,
  flip,
  textStyle,
  children,
  containerStyle,
}) => {
  const { onPressIn, onPressOut, onPress } = usePressRepeat({
    onTrigger,
    disabled,
    onShortTap,
  });

  return (
    <Pressable
      disabled={disabled}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      hitSlop={hitSlop}
      style={({ pressed }) => [
        flip ? styles.flip : null,
        containerStyle,
        pressed && !disabled ? styles.pressed : null,
      ]}>
      <Text style={textStyle}>{children}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  flip: {
    transform: [{ rotateY: '180deg' }],
  },
  pressed: {
    opacity: 0.72,
  },
});

export default OffsetArrowButton;
