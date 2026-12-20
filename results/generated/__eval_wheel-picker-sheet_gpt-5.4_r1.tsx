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
import { Modal, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import LanguageContext from '../context/language/LanguageContext';
import { Text } from '../ui/Text';
import type { LanguagePickerHandle } from '../utils/language';
import { getButtonStyleForLanguage, getDisplayStyleForLanguage } from '../utils/style';
import WheelPickerView, {
  type NativeProps,
} from '../../specs/WheelPickerViewNativeComponent';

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
const BACKDROP_COLOR = 'rgba(0, 0, 0, 0.4)';
const ACTION_COLOR = '#007AFF';
const SEPARATOR_COLOR = '#DDD7CC';
const WHEEL_ITEM_COLOR = '#7B766E';
const WHEEL_SELECTED_ITEM_COLOR = '#1F1F1F';
const WHEEL_INDICATOR_COLOR = 'rgba(255, 255, 255, 0.9)';
const WHEEL_CURTAIN_COLOR = 'transparent';
const WHEEL_HEIGHT = 216;
const WHEEL_ITEM_SPACE = 44;
const WHEEL_VISIBLE_ITEM_COUNT = 5;

type IWheelSelectEvent = Parameters<NonNullable<NativeProps['onItemSelected']>>[0];

const clampIndex = (index: number, itemCount: number) => {
  if (itemCount <= 0) {
    return 0;
  }

  if (index < 0) {
    return 0;
  }

  if (index >= itemCount) {
    return itemCount - 1;
  }

  return index;
};

const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  function WheelPickerSheet({ items, selectedIndex, onSelectIndex }, ref) {
    const { language } = useContext(LanguageContext);
    const { fontFamily, fontSize } = useMemo(
      () => getButtonStyleForLanguage(language),
      [language],
    );
    const { fontSize: wheelItemTextSize } = useMemo(
      () => getDisplayStyleForLanguage(language),
      [language],
    );

    const initialIndex = useMemo(
      () => clampIndex(selectedIndex, items.length),
      [items.length, selectedIndex],
    );

    const [isVisible, setIsVisible] = useState(false);
    const [draftSelectedIndex, setDraftSelectedIndex] = useState(initialIndex);

    const latestSelectedIndexRef = useRef(initialIndex);
    const isVisibleRef = useRef(false);

    useEffect(() => {
      if (isVisible) {
        return;
      }

      const nextIndex = clampIndex(selectedIndex, items.length);
      latestSelectedIndexRef.current = nextIndex;
      setDraftSelectedIndex(nextIndex);
    }, [isVisible, items.length, selectedIndex]);

    useEffect(() => {
      const nextIndex = clampIndex(latestSelectedIndexRef.current, items.length);
      if (nextIndex !== latestSelectedIndexRef.current) {
        latestSelectedIndexRef.current = nextIndex;
        setDraftSelectedIndex(nextIndex);
      }
    }, [items.length]);

    const closeSheet = useCallback(() => {
      if (!isVisibleRef.current) {
        return;
      }

      isVisibleRef.current = false;
      setIsVisible(false);
    }, []);

    const openSheet = useCallback(() => {
      if (isVisibleRef.current) {
        return;
      }

      const nextIndex = clampIndex(selectedIndex, items.length);
      latestSelectedIndexRef.current = nextIndex;
      setDraftSelectedIndex(nextIndex);
      isVisibleRef.current = true;
      setIsVisible(true);
      ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
    }, [items.length, selectedIndex]);

    const togglePicker = useCallback(
      (show?: boolean) => {
        if (show == null) {
          if (isVisibleRef.current) {
            closeSheet();
            return;
          }

          openSheet();
          return;
        }

        if (show) {
          openSheet();
          return;
        }

        closeSheet();
      },
      [closeSheet, openSheet],
    );

    useImperativeHandle(
      ref,
      () => ({
        focus: openSheet,
        togglePicker,
      }),
      [openSheet, togglePicker],
    );

    const handleCancel = useCallback(() => {
      closeSheet();
    }, [closeSheet]);

    const handleDone = useCallback(() => {
      const nextIndex = latestSelectedIndexRef.current;
      closeSheet();

      if (items.length === 0) {
        return;
      }

      onSelectIndex(nextIndex);
    }, [closeSheet, items.length, onSelectIndex]);

    const handleItemSelected = useCallback(
      (event: IWheelSelectEvent) => {
        const nextIndex = clampIndex(event.nativeEvent.position, items.length);
        latestSelectedIndexRef.current = nextIndex;
        setDraftSelectedIndex(nextIndex);
      },
      [items.length],
    );

    return (
      <Modal
        transparent
        visible={isVisible}
        animationType="slide"
        onRequestClose={handleCancel}
        statusBarTranslucent>
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={handleCancel} />
          <View style={styles.sheet}>
            <View style={styles.toolbar}>
              <TouchableOpacity style={styles.toolbarButton} onPress={handleCancel}>
                <Text
                  style={[
                    styles.toolbarText,
                    {
                      fontFamily,
                      fontSize,
                    },
                  ]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <View style={styles.toolbarSpacer} />
              <TouchableOpacity style={styles.toolbarButton} onPress={handleDone}>
                <Text
                  style={[
                    styles.toolbarText,
                    styles.doneText,
                    {
                      fontFamily,
                      fontSize,
                    },
                  ]}>
                  Done
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.wheelWrap}>
              <WheelPickerView
                style={styles.wheel}
                items={items}
                selectedIndex={draftSelectedIndex}
                itemTextSize={Math.round(wheelItemTextSize)}
                itemTextColor={WHEEL_ITEM_COLOR}
                selectedItemTextColor={WHEEL_SELECTED_ITEM_COLOR}
                indicatorColor={WHEEL_INDICATOR_COLOR}
                curtainColor={WHEEL_CURTAIN_COLOR}
                itemSpace={WHEEL_ITEM_SPACE}
                visibleItemCount={WHEEL_VISIBLE_ITEM_COUNT}
                curved={false}
                atmospheric={false}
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
    backgroundColor: BACKDROP_COLOR,
  },
  sheet: {
    backgroundColor: SHEET_BACKGROUND,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: 'hidden',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: SEPARATOR_COLOR,
    backgroundColor: SHEET_BACKGROUND,
  },
  toolbarButton: {
    minWidth: 78,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  toolbarSpacer: {
    flex: 1,
  },
  toolbarText: {
    color: ACTION_COLOR,
    textAlign: 'center',
  },
  doneText: {
    color: ACTION_COLOR,
  },
  wheelWrap: {
    height: WHEEL_HEIGHT,
    backgroundColor: SHEET_BACKGROUND,
  },
  wheel: {
    width: '100%',
    height: '100%',
  },
});

export default WheelPickerSheet;
