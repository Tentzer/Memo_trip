import { useAppTheme } from '@/context/ThemeContext';
import { PlaceCategoryIcon } from '@/components/PlaceCategoryIcon';
import { placeCategoryLabel } from '@/lib/placeCategory';
import { type MemoryPlaceCategory } from '@/types/memory';
import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { type LibraryStyles } from '@/components/library/styles';

interface CategoryFilterDropdownProps {
    isCategoryFilterVisible: boolean;
    isMemoSelectionMode: boolean;
    supportsCategoryFilter: boolean;
    styles: LibraryStyles;
    resetCategoryFilters: () => void;
    hasActiveCategoryFilters: boolean;
    categoriesInFolder: MemoryPlaceCategory[];
    activeCategoryFilters: Set<MemoryPlaceCategory>;
    toggleCategoryFilter: (category: MemoryPlaceCategory) => void;
    categoryCountsInFolder: Map<MemoryPlaceCategory, number>;
}

export default function CategoryFilterDropdown({
    isCategoryFilterVisible,
    isMemoSelectionMode,
    supportsCategoryFilter,
    styles,
    resetCategoryFilters,
    hasActiveCategoryFilters,
    categoriesInFolder,
    activeCategoryFilters,
    toggleCategoryFilter,
    categoryCountsInFolder,
}: CategoryFilterDropdownProps) {
    const { theme } = useAppTheme();
    return (
        isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter ? (
            <View style={styles.categoryFilterDropdown}>
                <TouchableOpacity
                    onPress={resetCategoryFilters}
                    style={styles.categoryFilterDropdownItem}
                >
                    <Ionicons
                        name="apps-outline"
                        size={16}
                        color={!hasActiveCategoryFilters ? '#0284c7' : theme.colors.textSecondary}
                    />
                    <Text
                        style={[
                            styles.categoryFilterDropdownLabel,
                            !hasActiveCategoryFilters
                                ? styles.categoryFilterDropdownLabelActive
                                : null,
                        ]}
                    >
                        All
                    </Text>
                    {!hasActiveCategoryFilters ? (
                        <Ionicons name="checkmark" size={16} color="#0284c7" />
                    ) : (
                        <View style={styles.categoryFilterDropdownCheckSpacer} />
                    )}
                </TouchableOpacity>
                {categoriesInFolder.map((category, index) => {
                    const isActive = activeCategoryFilters.has(category);
                    const isLast = index === categoriesInFolder.length - 1;
                    return (
                        <TouchableOpacity
                            key={category}
                            onPress={() => toggleCategoryFilter(category)}
                            style={[
                                styles.categoryFilterDropdownItem,
                                isLast ? styles.categoryFilterDropdownItemLast : null,
                            ]}
                        >
                            <PlaceCategoryIcon
                                category={category}
                                size={16}
                                color={isActive ? '#0284c7' : theme.colors.textSecondary}
                            />
                            <Text
                                style={[
                                    styles.categoryFilterDropdownLabel,
                                    isActive ? styles.categoryFilterDropdownLabelActive : null,
                                ]}
                            >
                                {placeCategoryLabel(category)}
                            </Text>
                            <Text style={styles.categoryFilterDropdownCount}>
                                {categoryCountsInFolder.get(category) ?? 0}
                            </Text>
                            {isActive ? (
                                <Ionicons name="checkmark" size={16} color="#0284c7" />
                            ) : (
                                <View style={styles.categoryFilterDropdownCheckSpacer} />
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        ) : null
    );
}
