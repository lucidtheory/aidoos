import * as React from 'react';
import {
  Text as RNText,
  type TextInstance,
  type TextProps,
} from 'react-native';

/**
 * RN Text ignores defaultProps for font scaling on modern React. Use this component
 * app-wide so system larger-text settings do not blow up fixed verse card layouts.
 */
export const Text = React.forwardRef<TextInstance, TextProps>(function Text(
  props,
  ref,
) {
  return (
    <RNText
      ref={ref}
      {...props}
      allowFontScaling={false}
      maxFontSizeMultiplier={1}
    />
  );
});
