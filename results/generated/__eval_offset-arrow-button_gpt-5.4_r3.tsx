import { FC, ReactNode } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Text } from '../ui/Text';
import { usePressRepeat } from '../hooks/usePressRepeat';

interface IOffsetArrowButton {
  disabled: boolean;
  onTrigger: () => void;
  /** Fires only for a completed short tap, not after hold-repeat. */
  onShortTap?: () => void;
  /** Mirrors the arrow glyph without changing the press target. */
  flip?: boolean;
  textStyle: StyleProp<TextStyle>;
  children: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

const hitSlop = {
  top: 30,
  right: 30,
  bottom: 30,
  left: 30,
};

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

  return (
    <Pressable
      {...pressHandlers}
      disabled={disabled}
      hitSlop={hitSlop}
      style={[styles.container, containerStyle]}
    >
      <View style={flip ? styles.flip : styles.glyphWrap}>
        <Text style={textStyle}>{children}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyphWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flip: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scaleX: -1 }],
  },
});

export default OffsetArrowButton;
