import { FC, ReactNode, useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { Text } from '../ui/Text';
import { usePressRepeat } from '../hooks/usePressRepeat';

interface IOffsetArrowButton {
  disabled: boolean;
  onTrigger: () => void;
  /** Fires only for a completed short tap, not after hold-repeat. */
  onShortTap?: () => void;
  /** Mirrors the arrow glyph horizontally. */
  flip?: boolean;
  textStyle: StyleProp<TextStyle>;
  children: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

const hitSlop = { top: 30, bottom: 30, left: 30, right: 30 };

const OffsetArrowButton: FC<IOffsetArrowButton> = ({
  disabled,
  onTrigger,
  onShortTap,
  flip = false,
  textStyle,
  children,
  containerStyle,
}) => {
  const pressHandlers = usePressRepeat({
    onTrigger,
    disabled,
    onShortTap,
  });

  const glyphStyle = useMemo(
    () => [textStyle, flip ? styles.flipped : null],
    [flip, textStyle],
  );

  return (
    <Pressable
      disabled={disabled}
      hitSlop={hitSlop}
      style={containerStyle}
      {...pressHandlers}
    >
      <Text style={glyphStyle}>{children}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  flipped: {
    transform: [{ scaleX: -1 }],
  },
});

export default OffsetArrowButton;
