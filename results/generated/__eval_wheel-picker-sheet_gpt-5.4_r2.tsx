import React, {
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
  type NativeSyntheticEvent,
  View,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { getButtonStyleForLanguage } from '../utils/style';
import type { LanguagePickerHandle } from '../utils/language';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';

interface IWheelPickerSheet {
  items: string[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

const SHEET_BACKGROUND = '#F7F4EE';
const BACKDROP = 'rgba(0, 0, 0, 0.35)';
const ACTION_COLOR = '#3B7DD8';
const ITEM_TEXT_COLOR = '#6E675D';
const SELECTED_ITEM_TEXT_COLOR = '#1F1B16';
const SELECTION_PILL = '#FFFFFF';
const SELECTION_PILL_BORDER = '#E5DED2';
const WHEEL_HEIGHT = 216;
const SELECTION_PILL_HEIGHT = 44;
const hitSlop = { top: 10, bottom: 10, left: 10, right: 10 };

const clampIndex = (index: number, itemCount: number) => {
  if (itemCount <= 0) {
    return 0;
  }

  return Math.min(Math.max(index, 0), itemCount - 1);
};

const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  function WheelPickerSheet({ items, selectedIndex, onSelectIndex }, ref) {
    const { language } = useContext(LanguageContext);
    const { fontFamily, fontSize } = useMemo(
      () => getButtonStyleForLanguage(language),
      [language],
    );
    const [visible, setVisible] = useState(false);
    const [wheelIndex, setWheelIndex] = useState(() =>
      clampIndex(selectedIndex, items.length),
    );
    const latestSelectedIndexRef = useRef(clampIndex(selectedIndex, items.length));

    useEffect(() => {
      if (!visible) {
        const nextIndex = clampIndex(selectedIndex, items.length);
        latestSelectedIndexRef.current = nextIndex;
        setWheelIndex(nextIndex);
      }
    }, [items.length, selectedIndex, visible]);

    const closeSheet = useCallback(() => {
      setVisible(false);
    }, []);

    const openSheet = useCallback(() => {
      if (visible) {
        return;
      }

      const nextIndex = clampIndex(selectedIndex, items.length);
      latestSelectedIndexRef.current = nextIndex;
      setWheelIndex(nextIndex);
      setVisible(true);
      ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
    }, [items.length, selectedIndex, visible]);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          openSheet();
        },
        togglePicker: (show?: boolean) => {
          if (show == null) {
            if (visible) {
              closeSheet();
            } else {
              openSheet();
            }
            return;
          }

          if (show) {
            openSheet();
            return;
          }

          closeSheet();
        },
      }),
      [closeSheet, openSheet, visible],
    );

    const handleCancel = useCallback(() => {
      closeSheet();
    }, [closeSheet]);

    const handleDone = useCallback(() => {
      onSelectIndex(latestSelectedIndexRef.current);
      closeSheet();
    }, [closeSheet, onSelectIndex]);

    const handleItemSelected = useCallback(
      (event: NativeSyntheticEvent<{ position: number }>) => {
        const nextIndex = clampIndex(event.nativeEvent.position, items.length);
        latestSelectedIndexRef.current = nextIndex;
        setWheelIndex(nextIndex);
      },
      [items.length],
    );

    return (
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={handleCancel} />
          <View style={styles.sheetCard}>
            <View style={styles.toolbar}>
              <Pressable onPress={handleCancel} hitSlop={hitSlop}>
                <Text
                  style={[
                    styles.actionText,
                    {
                      fontFamily,
                      fontSize,
                    },
                  ]}
                >
                  Cancel
                </Text>
              </Pressable>
              <Pressable onPress={handleDone} hitSlop={hitSlop}>
                <Text
                  style={[
                    styles.actionText,
                    styles.doneText,
                    {
                      fontFamily,
                      fontSize,
                    },
                  ]}
                >
                  Done
                </Text>
              </Pressable>
            </View>

            <View style={styles.wheelWrap}>
              <View style={styles.selectionPill} pointerEvents="none" />
              <WheelPickerView
                style={styles.wheel}
                items={items}
                selectedIndex={wheelIndex}
                itemTextColor={ITEM_TEXT_COLOR}
                selectedItemTextColor={SELECTED_ITEM_TEXT_COLOR}
                itemTextSize={22}
                onItemSelected={handleItemSelected}
              />
            </View>
          </View>
        </View>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BACKDROP,
  },
  sheetCard: {
    backgroundColor: SHEET_BACKGROUND,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingTop: 12,
    paddingBottom: 24,
    paddingHorizontal: 12,
  },
  toolbar: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  actionText: {
    color: ACTION_COLOR,
    lineHeight: 24,
  },
  doneText: {
    fontWeight: '600',
  },
  wheelWrap: {
    height: WHEEL_HEIGHT,
    justifyContent: 'center',
  },
  wheel: {
    height: WHEEL_HEIGHT,
  },
  selectionPill: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: (WHEEL_HEIGHT - SELECTION_PILL_HEIGHT) / 2,
    height: SELECTION_PILL_HEIGHT,
    borderRadius: 12,
    backgroundColor: SELECTION_PILL,
    borderWidth: 1,
    borderColor: SELECTION_PILL_BORDER,
  },
});

export default WheelPickerSheet;
