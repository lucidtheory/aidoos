import { FC, ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, TextStyle, View, ViewStyle } from 'react-native';
import { Text } from '../ui/Text';
import { usePressRepeat } from '../hooks/usePressRepeat';

interface IOffsetArrowButton {
  disabled: boolean;
  onTrigger: () => void;
  /** Fired only for a completed short tap (not after a hold-repeat session). */
  onShortTap?: () => void;
  /** Mirrors the arrow glyph horizontally. */
  flip?: boolean;
  textStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
}

const hitSlop = { top: 30, bottom: 30, left: 30, right: 30 };

const OffsetArrowButton: FC<IOffsetArrowButton> = ({
  disabled,
  onTrigger,
  onShortTap,
  flip = false,
  textStyle,
  containerStyle,
  children,
}) => {
  const pressHandlers = usePressRepeat({
    onTrigger,
    disabled,
    onShortTap,
  });

  return (
    <View style={containerStyle}>
      <Pressable
        disabled={disabled}
        hitSlop={hitSlop}
        {...pressHandlers}
      >
        <Text style={[textStyle, flip ? styles.flipped : null]}>
          {children}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  flipped: {
    transform: [{ scaleX: -1 }],
  },
});

export default OffsetArrowButton;
