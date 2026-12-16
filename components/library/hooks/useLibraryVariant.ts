import { useCallback, useEffect, useState } from 'react';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LIBRARY_SEGMENT_WIDTH } from '@/components/library/constants';
import type { LibraryVariant } from '@/components/library/types';

interface UseLibraryVariantArgs {
    variant: LibraryVariant;
    visible: boolean;
}

export function useLibraryVariant({
    variant,
    visible,
}: UseLibraryVariantArgs) {
    const [activeVariant, setActiveVariant] = useState<LibraryVariant>(variant);
    const [targetVariant, setTargetVariant] = useState<LibraryVariant>(variant);

    const segment = useSharedValue(variant === 'countries' ? 0 : 1);

    const librarySegmentIndicatorStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: segment.value * LIBRARY_SEGMENT_WIDTH }],
    }));
    const countriesPageStyle = useAnimatedStyle(() => ({
        opacity: 1 - segment.value,
    }));
    const privatePageStyle = useAnimatedStyle(() => ({
        opacity: segment.value,
    }));

    useEffect(() => {
        if (!visible) return;
        setActiveVariant(variant);
        setTargetVariant(variant);
        segment.value = variant === 'countries' ? 0 : 1;
    }, [segment, variant, visible]);

    const handleVariantChange = useCallback((nextVariant: LibraryVariant) => {
        if (nextVariant === activeVariant) return;
        const nextSegment = nextVariant === 'countries' ? 0 : 1;
        segment.value = withTiming(nextSegment, { duration: 180 });
        setActiveVariant(nextVariant);
        setTargetVariant(nextVariant);
    }, [activeVariant, segment]);

    return { activeVariant, targetVariant, librarySegmentIndicatorStyle, countriesPageStyle, privatePageStyle, handleVariantChange };
}
