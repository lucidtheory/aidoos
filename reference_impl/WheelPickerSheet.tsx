import React, {forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {Modal, PixelRatio, Pressable, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import WheelPickerView from '../../specs/WheelPickerViewNativeComponent';
import type {LanguagePickerHandle} from '../utils/language';

export interface IWheelPickerSheet {
    /** Display labels in wheel order (parallel to `values`). */
    items: string[];
    /** Values parallel to `items`; index is reported back through onSelectIndex. */
    selectedIndex: number;
    onSelectIndex: (index: number) => void;
}

const SHEET_BG = '#F7F4EE';
const WHEEL_HEIGHT = 216;
const PILL_HEIGHT = 44;

/**
 * Android bottom-sheet wheel picker — mirrors the iOS RNPickerSelect modal
 * (toolbar + wheel over a dimmed backdrop) using the shared native wheel view.
 * Exposes the same focus()/togglePicker() handle so callers can treat it
 * identically to the iOS picker ref.
 */
const WheelPickerSheet = forwardRef<LanguagePickerHandle, IWheelPickerSheet>(
    ({items, selectedIndex, onSelectIndex}, ref) => {
        const [visible, setVisible] = useState(false);
        const selectedIndexRef = useRef(selectedIndex);
        selectedIndexRef.current = selectedIndex;

        const open = () => setVisible(true);
        const close = () => setVisible(false);

        useImperativeHandle(ref, () => ({
            focus: open,
            togglePicker: (show?: boolean) => setVisible(v => show ?? !v),
        }));

        useEffect(() => {
            if (visible) {
                ReactNativeHapticFeedback.trigger('impactMedium', {
                    enableVibrateFallback: true,
                    ignoreAndroidSystemSettings: false,
                });
            }
        }, [visible]);

        return (
            <Modal
                transparent
                visible={visible}
                animationType="slide"
                onRequestClose={close}
                statusBarTranslucent>
                <Pressable style={styles.backdrop} onPress={close} />
                <View style={styles.sheet}>
                    <View style={styles.toolbar}>
                        <TouchableOpacity onPress={close} hitSlop={12}>
                            <Text style={styles.done}>Done</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.wheelWrap}>
                        <WheelPickerView
                            style={styles.wheel}
                            items={items}
                            selectedIndex={selectedIndex}
                            itemTextSize={Math.round(18 * PixelRatio.get())}
                            itemSpace={Math.round(8 * PixelRatio.get())}
                            visibleItemCount={5}
                            curved
                            atmospheric
                            curtain={false}
                            indicator={false}
                            itemTextColor="#66000000"
                            selectedItemTextColor="#000000"
                            onItemSelected={e => {
                                ReactNativeHapticFeedback.trigger('impactLight', {
                                    enableVibrateFallback: true,
                                    ignoreAndroidSystemSettings: false,
                                });
                                onSelectIndex(e.nativeEvent.position);
                            }}
                        />
                        <View pointerEvents="none" style={styles.pill} />
                    </View>
                </View>
            </Modal>
        );
    },
);

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    sheet: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: SHEET_BG,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: 'grey',
    },
    toolbar: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    done: {
        color: '#0A7CFF',
        fontSize: 17,
        fontWeight: '600',
    },
    wheelWrap: {
        height: WHEEL_HEIGHT,
    },
    wheel: {
        height: WHEEL_HEIGHT,
        alignSelf: 'stretch',
    },
    pill: {
        position: 'absolute',
        left: 16,
        right: 16,
        top: (WHEEL_HEIGHT - PILL_HEIGHT) / 2,
        height: PILL_HEIGHT,
        borderRadius: PILL_HEIGHT / 2,
        backgroundColor: 'rgba(0,0,0,0.10)',
    },
});

export default WheelPickerSheet;
