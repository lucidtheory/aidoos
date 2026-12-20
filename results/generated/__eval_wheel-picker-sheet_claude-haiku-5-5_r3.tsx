import { forwardRef, useCallback, useImperativeHandle, useRef, useState, useEffect } from 'react';
import { Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';

export interface IWheelPickerSheetHandle {
  focus: () => void;
  togglePicker: (show?: boolean) => void;
}

interface IWheelPickerSheet {
  items: string[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

const WHEEL_HEIGHT = 216;
const SELECTION_PILL_HEIGHT = 44;
const SHEET_BG = '#F7F4EE';
const ITEM_TEXT_SIZE = 22;
const ITEM_TEXT_COLOR = '#555555';
const SELECTED_ITEM_TEXT_COLOR = '#000000';

const WheelPickerSheet = forwardRef<IWheelPickerSheetHandle, IWheelPickerSheet>(
  ({ items, selectedIndex, onSelectIndex }, ref) => {
    const [visible, setVisible] = useState(false);
    const selectedRef = useRef<number>(selectedIndex);

    useEffect(() => {
      selectedRef.current = selectedIndex;
    }, [selectedIndex]);

    const open = useCallback(() => {
      ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
      setVisible(true);
    }, []);

    const close = useCallback(() => {
      setVisible(false);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => open(),
        togglePicker: (show?: boolean) => {
          if (show === undefined) {
            setVisible(prev => {
              if (!prev) {
                ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
              }
              return !prev;
            });
          } else if (show) {
            open();
          } else {
            close();
          }
        },
      }),
      [open, close],
    );

    const handleWheelSelect = useCallback((event: { nativeEvent: { position: number } }) => {
      selectedRef.current = event.nativeEvent.position;
    }, []);

    const handleDone = useCallback(() => {
      onSelectIndex(selectedRef.current);
      close();
    }, [onSelectIndex, close]);

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={close}
      >
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={close} />
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              <TouchableOpacity onPress={close} hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}>
                <Text style={styles.toolbarText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDone} hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}>
                <Text style={styles.toolbarText}>Done</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.wheelContainer}>
              <WheelPickerView
                style={styles.wheel}
                items={items}
                selectedIndex={selectedIndex}
                itemTextSize={ITEM_TEXT_SIZE}
                itemTextColor={ITEM_TEXT_COLOR}
                selectedItemTextColor={SELECTED_ITEM_TEXT_COLOR}
                onItemSelected={handleWheelSelect}
              />
              <View pointerEvents="none" style={styles.selectionPill} />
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
    paddingVertical: 12,
  },
  toolbarText: {
    fontSize: 18,
    color: 'black',
  },
  wheelContainer: {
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
    height: SELECTION_PILL_HEIGHT,
    top: (WHEEL_HEIGHT - SELECTION_PILL_HEIGHT) / 2,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
});

export default WheelPickerSheet;
