import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Keyboard } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import { Extrapolation, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { LIBRARY_DISMISS_DRAG_THRESHOLD, LIBRARY_DISMISS_VELOCITY, LIBRARY_SHEET_SPRING } from '@/components/library/constants';
import type { LibraryFolder } from '@/components/library/types';

interface UseLibrarySheetArgs {
    windowHeight: number;
    enableSwipeToClose: boolean;
    visible: boolean;
    sheetTravel: SharedValue<number>;
    dismissDragY: SharedValue<number>;
    setSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    setPreviousSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    clearMemoSelectionMode: () => void;
    onClose: () => void;
    closeOverlay: () => void;
}

export function useLibrarySheet({
    windowHeight,
    enableSwipeToClose,
    visible,
    sheetTravel,
    dismissDragY,
    setSelectedFolder,
    setPreviousSelectedFolder,
    clearMemoSelectionMode,
    onClose,
    closeOverlay,
}: UseLibrarySheetArgs) {
    const screenHeight = useSharedValue(windowHeight || 800);
    const [sheetMounted, setSheetMounted] = useState(false);
    const [usesSheet, setUsesSheet] = useState(false);
    const [gridReady, setGridReady] = useState(false);
    if (enableSwipeToClose && !usesSheet) {
        setUsesSheet(true);
    }
    if ((enableSwipeToClose || usesSheet) && visible && !sheetMounted) {
        setSheetMounted(true);
    }

    const markGridReady = useCallback(() => {
        setGridReady(true);
    }, []);

    useEffect(() => {
        const height = windowHeight || 800;
        screenHeight.value = height;
        sheetTravel.value = height;
        if (!visible) dismissDragY.value = height;
    }, [dismissDragY, screenHeight, sheetTravel, visible, windowHeight]);

    useEffect(() => {
        if (!usesSheet || !visible) return;
        dismissDragY.value = withSpring(0, LIBRARY_SHEET_SPRING, (finished) => {
            if (finished) runOnJS(markGridReady)();
        });
    }, [dismissDragY, markGridReady, usesSheet, visible]);

    const finishClose = useCallback(() => {
        Keyboard.dismiss();
        setSelectedFolder(null);
        setPreviousSelectedFolder(null);
        clearMemoSelectionMode();
        onClose();
        closeOverlay();
    }, [clearMemoSelectionMode, closeOverlay, onClose, setPreviousSelectedFolder, setSelectedFolder]);

    const handleClose = useCallback(() => {
        if (!(enableSwipeToClose || usesSheet)) {
            finishClose();
            return;
        }
        dismissDragY.value = withSpring(screenHeight.value, LIBRARY_SHEET_SPRING, (finished) => {
            if (finished) runOnJS(finishClose)();
        });
    }, [dismissDragY, enableSwipeToClose, finishClose, screenHeight, usesSheet]);

    const dismissPanGesture = useMemo(() => (
        Gesture.Pan()
            .enabled(enableSwipeToClose)
            .activeOffsetY(8)
            .failOffsetX([-24, 24])
            .onUpdate((event) => {
                if (event.translationY > 0) {
                    dismissDragY.value = event.translationY;
                }
            })
            .onEnd((event) => {
                if (event.translationY > LIBRARY_DISMISS_DRAG_THRESHOLD || event.velocityY > LIBRARY_DISMISS_VELOCITY) {
                    dismissDragY.value = withSpring(screenHeight.value, LIBRARY_SHEET_SPRING, (finished) => {
                        if (finished) runOnJS(finishClose)();
                    });
                    return;
                }
                dismissDragY.value = withSpring(0, LIBRARY_SHEET_SPRING);
            })
    ), [dismissDragY, enableSwipeToClose, finishClose, screenHeight]);

    useEffect(() => {
        if (!enableSwipeToClose || !visible) return;
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            handleClose();
            return true;
        });
        return () => subscription.remove();
    }, [enableSwipeToClose, handleClose, visible]);

    const dismissAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: dismissDragY.value }],
    }));

    const backdropAnimatedStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            dismissDragY.value,
            [0, screenHeight.value || 1],
            [0.4, 0],
            Extrapolation.CLAMP,
        ),
    }));

    return { sheetMounted, usesSheet, gridReady, handleClose, dismissPanGesture, dismissAnimatedStyle, backdropAnimatedStyle };
}
