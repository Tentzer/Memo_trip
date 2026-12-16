import React from 'react';
import { View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { type LibraryStyles } from '@/components/library/styles';
import LibrarySheetSkeleton from '@/components/library/LibrarySheetSkeleton';

interface LibrarySheetOverlayProps {
    styles: LibraryStyles;
    visible: boolean;
    backdropAnimatedStyle: { opacity: number; };
    dismissAnimatedStyle: { transform: { translateY: number; }[]; };
    gridReady: boolean;
    libraryContent: React.JSX.Element;
}

export default function LibrarySheetOverlay({
    styles,
    visible,
    backdropAnimatedStyle,
    dismissAnimatedStyle,
    gridReady,
    libraryContent,
}: LibrarySheetOverlayProps) {
    return (
        <View style={styles.sheetOverlay} pointerEvents={visible ? 'box-none' : 'none'}>
            <Reanimated.View
                pointerEvents={visible ? 'auto' : 'none'}
                style={[styles.sheetBackdrop, backdropAnimatedStyle]}
            />
            <Reanimated.View
                pointerEvents={visible ? 'auto' : 'none'}
                style={[styles.sheetOverlayPanel, dismissAnimatedStyle]}
            >
                {gridReady ? libraryContent : <LibrarySheetSkeleton />}
            </Reanimated.View>
        </View>
    );
}
