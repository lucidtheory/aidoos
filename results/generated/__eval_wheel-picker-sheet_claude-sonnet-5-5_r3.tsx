import { forwardRef, useCallback, useContext, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { getButtonStyleForLanguage } from '../utils/style';
import type { LanguagePickerHandle } from '../utils/language';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';

interface IWheelPickerSheet {
  /** Display labels for each wheel row. */
  items: string[];
  /** Index currently selected by the caller. */
  selectedIndex: number;
  /** Called with the latest wheel index when Done is pressed. */
  onSelectIndex: (index: number) => void;
}

const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
const hitSlop = { top: 5, bottom: 5, left: 5, right: 5 };

const SHEET_BG = '#F7F4EE';
const WHEEL_HEIGHT = 216;
const PILL_HEIGHT = 44;

/** Android counterpart of the iOS RNPickerSelect modal wheel. */
const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  ({ items, selectedIndex, onSelectIndex }, ref) => {
    const { language } = useContext(LanguageContext);
    const { fontFamily, fontSize } = useMemo(
      () => getButtonStyleForLanguage(language),
      [language],
    );
    const [visible, setVisible] = useState(false);
    const visibleRef = useRef(false);
    const currentIndexRef = useRef(selectedIndex);

    const setOpen = useCallback((show: boolean) => {
      if (show === visibleRef.current) {
        return;
      }
      if (show) {
        currentIndexRef.current = selectedIndex;
        ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
      }
      visibleRef.current = show;
      setVisible(show);
    }, [selectedIndex]);

    useImperativeHandle(ref, () => ({
      focus: () => setOpen(true),
      togglePicker: (show?: boolean) => setOpen(show ?? !visibleRef.current),
    }), [setOpen]);

    const handleClose = useCallback(() => setOpen(false), [setOpen]);

    const handleDone = useCallback(() => {
      onSelectIndex(currentIndexRef.current);
      setOpen(false);
    }, [onSelectIndex, setOpen]);

    const handleItemSelected = useCallback(
      (event: { nativeEvent: { position: number } }) => {
        currentIndexRef.current = event.nativeEvent.position;
      },
      [],
    );

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={handleClose} />
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              <TouchableOpacity onPress={handleClose} hitSlop={hitSlop}>
                <Text style={[styles.toolbarLabel, { fontFamily, fontSize }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDone} hitSlop={hitSlop}>
                <Text style={[styles.toolbarLabel, { fontFamily, fontSize }]}>Done</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.wheelWrap}>
              <View pointerEvents="none" style={styles.pill} />
              <WheelPickerView
                style={styles.wheel}
                items={items}
                selectedIndex={selectedIndex}
                itemTextSize={22}
                itemTextColor="#8A8577"
                selectedItemTextColor="#1C1C1C"
                visibleItemCount={5}
                indicator={false}
                curtain={false}
                onItemSelected={handleItemSelected}
              />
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
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: SHEET_BG,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 16,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  toolbarLabel: {
    color: 'black',
  },
  wheelWrap: {
    height: WHEEL_HEIGHT,
    justifyContent: 'center',
  },
  wheel: {
    height: WHEEL_HEIGHT,
    width: '100%',
  },
  pill: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: PILL_HEIGHT,
    top: (WHEEL_HEIGHT - PILL_HEIGHT) / 2,
    borderRadius: PILL_HEIGHT / 2,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
});

export default WheelPickerSheet;
