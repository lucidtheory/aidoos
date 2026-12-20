import { forwardRef, useCallback, useContext, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import type { NativeSyntheticEvent } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { getButtonStyleForLanguage } from '../utils/style';
import type { LanguagePickerHandle } from '../utils/language';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';

interface IWheelPickerSheet {
  /** Display labels shown on the wheel. */
  items: string[];
  /** Currently committed index. */
  selectedIndex: number;
  /** Called with the latest wheel index when the user taps Done. */
  onSelectIndex: (index: number) => void;
}

const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 };

const SHEET_BG = '#F7F4EE';
const WHEEL_HEIGHT = 216;

/** Android bottom-sheet equivalent of the iOS RNPickerSelect modal wheel. */
const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  ({ items, selectedIndex, onSelectIndex }, ref) => {
    const { language } = useContext(LanguageContext);
    const insets = useSafeAreaInsets();
    const [visible, setVisible] = useState(false);
    const visibleRef = useRef(false);
    const currentIndexRef = useRef(selectedIndex);

    const { fontFamily, fontSize } = useMemo(
      () => getButtonStyleForLanguage(language),
      [language],
    );

    const open = useCallback(() => {
      if (visibleRef.current) {
        return;
      }
      visibleRef.current = true;
      currentIndexRef.current = selectedIndex;
      ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
      setVisible(true);
    }, [selectedIndex]);

    const close = useCallback(() => {
      visibleRef.current = false;
      setVisible(false);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => open(),
        togglePicker: (show?: boolean) => {
          const next = show ?? !visibleRef.current;
          if (next) {
            open();
          } else {
            close();
          }
        },
      }),
      [open, close],
    );

    const handleItemSelected = useCallback(
      (event: NativeSyntheticEvent<Readonly<{ position: number }>>) => {
        currentIndexRef.current = event.nativeEvent.position;
      },
      [],
    );

    const handleDone = useCallback(() => {
      onSelectIndex(currentIndexRef.current);
      close();
    }, [onSelectIndex, close]);

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={close}
        statusBarTranslucent
      >
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={close} />
          <View style={[styles.sheet, { paddingBottom: insets.bottom }]}>
            <View style={styles.toolbar}>
              <Pressable onPress={close} hitSlop={hitSlop}>
                <Text style={[styles.toolbarLabel, { fontFamily, fontSize }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleDone} hitSlop={hitSlop}>
                <Text style={[styles.toolbarLabel, styles.done, { fontFamily, fontSize }]}>Done</Text>
              </Pressable>
            </View>
            <WheelPickerView
              style={styles.wheel}
              items={items}
              selectedIndex={selectedIndex}
              itemTextColor="#8A857B"
              selectedItemTextColor="#1A1A1A"
              curtainColor="#E9E4D8"
              indicatorColor="#CFC8B8"
              itemTextSize={22}
              itemSpace={20}
              visibleItemCount={5}
              curved
              atmospheric
              indicator
              curtain
              onItemSelected={handleItemSelected}
            />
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
    overflow: 'hidden',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  toolbarLabel: {
    color: '#1A1A1A',
  },
  done: {
    fontWeight: '600',
  },
  wheel: {
    height: WHEEL_HEIGHT,
    width: '100%',
  },
});

export default WheelPickerSheet;
