import { FC, ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { Text } from '../ui/Text';
import { usePressRepeat } from '../hooks/usePressRepeat';

interface IOffsetArrowButton {
  disabled: boolean;
  /** Fires on a short tap and repeatedly while the button is held. */
  onTrigger: () => void;
  /** Fires only for a completed short tap (not after a hold-repeat session). */
  onShortTap?: () => void;
  /** Mirrors the arrow glyph horizontally. */
  flip?: boolean;
  textStyle?: StyleProp<TextStyle>;
  children: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

const hitSlop = { top: 30, bottom: 30, left: 30, right: 30 };

const OffsetArrowButton: FC<IOffsetArrowButton> = ({
  disabled,
  onTrigger,
  onShortTap,
  flip,
  textStyle,
  children,
  containerStyle,
}) => {
  const pressHandlers = usePressRepeat({ onTrigger, disabled, onShortTap });

  return (
    <Pressable
      {...pressHandlers}
      disabled={disabled}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={containerStyle}
    >
      <Text style={[textStyle, flip ? styles.flip : undefined]}>
        {children}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  flip: {
    transform: [{ scaleX: -1 }],
  },
});

export default OffsetArrowButton;
