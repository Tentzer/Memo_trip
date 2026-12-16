import { type MemoryPlaceCategory } from '@/types/memory';
import { useCallback, useState } from 'react';

export function useCategoryFilters() {
    const [isCategoryFilterVisible, setIsCategoryFilterVisible] = useState(false);

    const [activeCategoryFilters, setActiveCategoryFilters] = useState<Set<MemoryPlaceCategory>>(
        () => new Set(),
    );

    const clearCategoryFilters = useCallback(() => {
        setIsCategoryFilterVisible(false);
        setActiveCategoryFilters(new Set());
    }, []);

    const resetCategoryFilters = useCallback(() => {
        setActiveCategoryFilters(new Set());
    }, []);

    const toggleCategoryFilter = useCallback((category: MemoryPlaceCategory) => {
        setActiveCategoryFilters((previous) => {
            const next = new Set(previous);
            if (next.has(category)) {
                next.delete(category);
            } else {
                next.add(category);
            }
            return next;
        });
    }, []);

    return { isCategoryFilterVisible, setIsCategoryFilterVisible, activeCategoryFilters, clearCategoryFilters, resetCategoryFilters, toggleCategoryFilter };
}
