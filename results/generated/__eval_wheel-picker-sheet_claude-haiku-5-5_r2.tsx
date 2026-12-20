import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import type { LanguagePickerHandle } from '../utils/language';
import WheelPickerViewNativeComponent from '../../specs/WheelPickerViewNativeComponent';

interface IWheelPickerSheet {
  items: string[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
const SHEET_BG = '#F7F4EE';
const WHEEL_HEIGHT = 216;
const SELECTION_PILL_HEIGHT = 44;
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

/** Bottom-sheet wheel picker for Android, mirroring the iOS RNPickerSelect modal. */
const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  ({ items, selectedIndex, onSelectIndex }, ref) => {
    const [visible, setVisible] = useState(false);
    const propIndexRef = useRef(selectedIndex);
    propIndexRef.current = selectedIndex;
    const selectedRef = useRef(selectedIndex);

    useEffect(() => {
      if (!visible) return;
      selectedRef.current = propIndexRef.current;
      ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
    }, [visible]);

    const focus = useCallback(() => setVisible(true), []);
    const togglePicker = useCallback((show?: boolean) => setVisible(prev => show ?? !prev), []);

    useImperativeHandle(ref, () => ({ focus, togglePicker }), [focus, togglePicker]);

    const close = useCallback(() => setVisible(false), []);

    const handleWheelSelect = useCallback((event: { nativeEvent: { position: number } }) => {
      selectedRef.current = event.nativeEvent.position;
    }, []);

    const handleDone = useCallback(() => {
      onSelectIndex(selectedRef.current);
      setVisible(false);
    }, [onSelectIndex]);

    return (
      <Modal visible={visible} transparent animationType='slide' onRequestClose={close}>
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={close} accessibilityRole='button' />
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              <Pressable onPress={close} hitSlop={HIT_SLOP} accessibilityRole='button'>
                <Text style={styles.toolbarText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleDone} hitSlop={HIT_SLOP} accessibilityRole='button'>
                <Text style={styles.toolbarText}>Done</Text>
              </Pressable>
            </View>
            <View style={styles.wheelWrap}>
              <WheelPickerViewNativeComponent
                style={styles.wheel}
                items={items}
                selectedIndex={selectedIndex}
                itemTextSize={22}
                itemTextColor='#8A8577'
                selectedItemTextColor='#1F1D1A'
                onItemSelected={handleWheelSelect}
              />
              <View pointerEvents='none' style={styles.selectionPill} />
            </View>
          </View>
        </View>
      </Modal>
    );
  },
);

WheelPickerSheet.displayName = 'WheelPickerSheet';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    backgroundColor: SHEET_BG,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  toolbarText: {
    fontSize: 17,
    color: '#1F1D1A',
  },
  wheelWrap: {
    height: WHEEL_HEIGHT,
    justifyContent: 'center',
  },
  wheel: {
    height: WHEEL_HEIGHT,
    width: '100%',
  },
  selectionPill: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: (WHEEL_HEIGHT - SELECTION_PILL_HEIGHT) / 2,
    height: SELECTION_PILL_HEIGHT,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 8,
  },
});

export default WheelPickerSheet;
