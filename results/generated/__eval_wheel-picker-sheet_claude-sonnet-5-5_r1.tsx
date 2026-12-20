import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeSyntheticEvent } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { getButtonStyleForLanguage } from '../utils/style';
import type { LanguagePickerHandle } from '../utils/language';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';

interface IWheelPickerSheet {
  /** Display labels, one per wheel row. */
  items: string[];
  /** Currently committed index. */
  selectedIndex: number;
  /** Called with the chosen index when the user taps Done. */
  onSelectIndex: (index: number) => void;
}

const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };

const WHEEL_HEIGHT = 216;
const PILL_HEIGHT = 44;
const VISIBLE_ITEM_COUNT = 5;
const ITEM_TEXT_SIZE = 20;
const SHEET_BG = '#F7F4EE';
const TEXT_COLOR = '#8A8578';
const SELECTED_TEXT_COLOR = '#000000';
const PILL_COLOR = 'rgba(0, 0, 0, 0.07)';
const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 };

/**
 * Android bottom-sheet wheel picker mirroring the iOS RNPickerSelect modal.
 * Exposes the LanguagePickerHandle contract through its ref.
 */
const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  ({ items, selectedIndex, onSelectIndex }, ref) => {
    const { language } = useContext(LanguageContext);
    const { fontFamily, fontSize } = useMemo(
      () => getButtonStyleForLanguage(language),
      [language],
    );
    const [visible, setVisible] = useState(false);
    const [openIndex, setOpenIndex] = useState(selectedIndex);
    const selectedRef = useRef(selectedIndex);
    const selectedIndexRef = useRef(selectedIndex);
    selectedIndexRef.current = selectedIndex;

    useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          setVisible(true);
        },
        togglePicker: (show?: boolean) => {
          setVisible(prev => (show === undefined ? !prev : show));
        },
      }),
      [],
    );

    useEffect(() => {
      if (visible) {
        selectedRef.current = selectedIndexRef.current;
        setOpenIndex(selectedIndexRef.current);
        ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
      }
    }, [visible]);

    const close = useCallback(() => {
      setVisible(false);
    }, []);

    const handleDone = useCallback(() => {
      onSelectIndex(selectedRef.current);
      setVisible(false);
    }, [onSelectIndex]);

    const handleItemSelected = useCallback(
      (event: NativeSyntheticEvent<Readonly<{ position: number }>>) => {
        selectedRef.current = event.nativeEvent.position;
      },
      [],
    );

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
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              <TouchableOpacity onPress={close} hitSlop={hitSlop}>
                <Text style={[styles.toolbarLabel, { fontFamily, fontSize }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDone} hitSlop={hitSlop}>
                <Text style={[styles.toolbarLabel, styles.done, { fontFamily, fontSize }]}>Done</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.wheelWrap}>
              <View pointerEvents="none" style={styles.pill} />
              <WheelPickerView
                style={styles.wheel}
                items={items}
                selectedIndex={openIndex}
                itemTextColor={TEXT_COLOR}
                selectedItemTextColor={SELECTED_TEXT_COLOR}
                itemTextSize={ITEM_TEXT_SIZE}
                visibleItemCount={VISIBLE_ITEM_COUNT}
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    backgroundColor: SHEET_BG,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 16,
    overflow: 'hidden',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  toolbarLabel: {
    color: 'black',
  },
  done: {
    fontWeight: '600',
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
    borderRadius: 10,
    backgroundColor: PILL_COLOR,
  },
});

export default WheelPickerSheet;
