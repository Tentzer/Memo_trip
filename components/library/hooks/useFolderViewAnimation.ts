import { useEffect, useMemo, useRef } from 'react';
import { Animated } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';

interface UseFolderViewAnimationArgs {
    selectedFolder: LibraryFolder | null;
}

export function useFolderViewAnimation({
    selectedFolder,
}: UseFolderViewAnimationArgs) {
    const folderViewAnimation = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (!selectedFolder) return;

        folderViewAnimation.setValue(0);
        Animated.timing(folderViewAnimation, {
            toValue: 1,
            duration: 360,
            useNativeDriver: true,
        }).start();
    }, [folderViewAnimation, selectedFolder]);

    const folderViewAnimatedStyle = useMemo(
        () => ({
            opacity: folderViewAnimation,
            transform: [
                {
                    translateY: folderViewAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [28, 0],
                    }),
                },
            ],
        }),
        [folderViewAnimation]
    );

    return { folderViewAnimatedStyle };
}
