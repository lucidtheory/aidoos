import { forwardRef, useCallback, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';
import LanguageContext from '../context/language/LanguageContext';
import type { LanguagePickerHandle } from '../utils/language';
import { getButtonStyleForLanguage } from '../utils/style';
import { Text } from '../ui/Text';

interface IWheelPickerSheet {
  items: string[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

const hapticOptions = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
const WHEEL_HEIGHT = 216;
const SELECTION_PILL_HEIGHT = 44;
const SHEET_BG = '#F7F4EE';
const TEXT_COLOR = '#1A1A1A';
const ITEM_TEXT_SIZE = 22;
const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 };

const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  ({ items, selectedIndex, onSelectIndex }, ref) => {
    const { language } = useContext(LanguageContext);
    const { fontFamily, fontSize } = useMemo(() => getButtonStyleForLanguage(language), [language]);

    const [visible, setVisible] = useState(false);
    const visibleRef = useRef(false);
    const selectedRef = useRef(selectedIndex);

    const setSheetVisible = useCallback((next: boolean) => {
      visibleRef.current = next;
      setVisible(next);
    }, []);

    useEffect(() => {
      if (!visibleRef.current) {
        selectedRef.current = selectedIndex;
      }
    }, [selectedIndex]);

    useEffect(() => {
      if (visible) {
        ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
      }
    }, [visible]);

    const togglePicker = useCallback((show?: boolean) => {
      const next = show ?? !visibleRef.current;
      if (next) {
        selectedRef.current = selectedIndex;
      }
      setSheetVisible(next);
    }, [selectedIndex, setSheetVisible]);

    const focus = useCallback(() => togglePicker(true), [togglePicker]);

    useImperativeHandle(ref, () => ({ focus, togglePicker }), [focus, togglePicker]);

    const close = useCallback(() => setSheetVisible(false), [setSheetVisible]);

    const handleSelect = useCallback((e: { nativeEvent: { position: number } }) => {
      selectedRef.current = e.nativeEvent.position;
    }, []);

    const handleDone = useCallback(() => {
      onSelectIndex(selectedRef.current);
      close();
    }, [onSelectIndex, close]);

    return (
      <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={close} />
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              <Pressable onPress={close} hitSlop={hitSlop}>
                <Text style={[styles.toolbarText, { fontFamily, fontSize }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleDone} hitSlop={hitSlop}>
                <Text style={[styles.toolbarText, { fontFamily, fontSize }]}>Done</Text>
              </Pressable>
            </View>
            <View style={styles.wheelWrap}>
              <View pointerEvents="none" style={styles.selectionPill} />
              <WheelPickerView
                items={items}
                selectedIndex={selectedIndex}
                itemTextSize={ITEM_TEXT_SIZE}
                itemTextColor={TEXT_COLOR}
                selectedItemTextColor={TEXT_COLOR}
                onItemSelected={handleSelect}
                style={styles.wheel}
              />
            </View>
          </View>
        </View>
      </Modal>
    );
  },
);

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
    color: TEXT_COLOR,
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
    left: 16,
    right: 16,
    height: SELECTION_PILL_HEIGHT,
    top: (WHEEL_HEIGHT - SELECTION_PILL_HEIGHT) / 2,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 8,
  },
});

export default WheelPickerSheet;
