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
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { Text } from '../ui/Text';
import LanguageContext from '../context/language/LanguageContext';
import { getButtonStyleForLanguage } from '../utils/style';
import { DEFAULT_LANGUAGE, type LanguagePickerHandle } from '../utils/language';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';

interface IWheelPickerSheet {
  items: string[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}

interface IWheelPickerSelectedEvent {
  nativeEvent: {
    position: number;
  };
}

const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

const clampIndex = (index: number, itemCount: number) => {
  if (itemCount <= 0) {
    return 0;
  }

  return Math.min(Math.max(index, 0), itemCount - 1);
};

const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
  function WheelPickerSheet({ items, selectedIndex, onSelectIndex }, ref) {
    const { language } = useContext(LanguageContext);
    const effectiveLanguage = language ?? DEFAULT_LANGUAGE;
    const { fontFamily, fontSize } = useMemo(
      () => getButtonStyleForLanguage(effectiveLanguage),
      [effectiveLanguage],
    );

    const [visible, setVisible] = useState(false);
    const [draftIndex, setDraftIndex] = useState(() =>
      clampIndex(selectedIndex, items.length),
    );

    const visibleRef = useRef(false);
    const selectedIndexRef = useRef(clampIndex(selectedIndex, items.length));

    const syncDraftToProp = useCallback(() => {
      const clampedIndex = clampIndex(selectedIndex, items.length);
      selectedIndexRef.current = clampedIndex;
      setDraftIndex(clampedIndex);
    }, [items.length, selectedIndex]);

    useEffect(() => {
      visibleRef.current = visible;
    }, [visible]);

    useEffect(() => {
      syncDraftToProp();
    }, [syncDraftToProp]);

    useEffect(() => {
      if (!visible) {
        return;
      }

      ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
    }, [visible]);

    const openSheet = useCallback(() => {
      syncDraftToProp();
      setVisible(true);
    }, [syncDraftToProp]);

    const dismissSheet = useCallback(() => {
      syncDraftToProp();
      setVisible(false);
    }, [syncDraftToProp]);

    const closeSheet = useCallback(() => {
      setVisible(false);
    }, []);

    const togglePicker = useCallback(
      (show?: boolean) => {
        const shouldShow = show ?? !visibleRef.current;

        if (shouldShow) {
          openSheet();
          return;
        }

        dismissSheet();
      },
      [dismissSheet, openSheet],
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
      dismissSheet();
    }, [dismissSheet]);

    const handleDone = useCallback(() => {
      onSelectIndex(selectedIndexRef.current);
      closeSheet();
    }, [closeSheet, onSelectIndex]);

    const handleItemSelected = useCallback((event: IWheelPickerSelectedEvent) => {
      const nextIndex = clampIndex(event.nativeEvent.position, items.length);
      selectedIndexRef.current = nextIndex;
      setDraftIndex(nextIndex);
    }, [items.length]);

    return (
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={dismissSheet}
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={dismissSheet} />
          <SafeAreaView style={styles.card}>
            <View style={styles.toolbar}>
              <TouchableOpacity
                style={styles.toolbarButton}
                onPress={handleCancel}
                hitSlop={stylesHitSlop}
              >
                <Text
                  style={[
                    styles.toolbarLabel,
                    styles.cancelLabel,
                    {
                      fontFamily,
                      fontSize,
                    },
                  ]}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toolbarButton, styles.doneButton]}
                onPress={handleDone}
                hitSlop={stylesHitSlop}
              >
                <Text
                  style={[
                    styles.toolbarLabel,
                    styles.doneLabel,
                    {
                      fontFamily,
                      fontSize,
                    },
                  ]}
                >
                  Done
                </Text>
              </TouchableOpacity>
            </View>
            <WheelPickerView
              style={styles.wheel}
              items={items}
              selectedIndex={draftIndex}
              itemTextColor="#7A766F"
              selectedItemTextColor="#111111"
              curtainColor="#E9E2D5"
              indicatorColor="#E9E2D5"
              itemTextSize={fontSize}
              itemSpace={44}
              visibleItemCount={5}
              curved={false}
              atmospheric={false}
              indicator={false}
              curtain
              onItemSelected={handleItemSelected}
            />
          </SafeAreaView>
        </View>
      </Modal>
    );
  },
);

const stylesHitSlop = {
  top: 8,
  bottom: 8,
  left: 8,
  right: 8,
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  card: {
    backgroundColor: '#F7F4EE',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  toolbar: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D3CDC2',
    backgroundColor: '#F7F4EE',
  },
  toolbarButton: {
    minWidth: 72,
    justifyContent: 'center',
  },
  doneButton: {
    alignItems: 'flex-end',
  },
  toolbarLabel: {
    color: '#1D1D1F',
  },
  cancelLabel: {
    color: '#6C675F',
  },
  doneLabel: {
    color: '#3B7DD8',
  },
  wheel: {
    height: 216,
    backgroundColor: '#F7F4EE',
  },
});

WheelPickerSheet.displayName = 'WheelPickerSheet';

export default WheelPickerSheet;
