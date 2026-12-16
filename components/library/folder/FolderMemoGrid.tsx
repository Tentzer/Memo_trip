import { type CustomFolder, type Memory } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { PlaceCategoryIcon } from '@/components/PlaceCategoryIcon';
import { pinImageUri } from '@/lib/mapMemoryPins';
import { type MemoryPlaceCategory } from '@/types/memory';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { PLACEHOLDER_URL } from '@/components/library/constants';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface FolderMemoGridProps {
    filteredFolderMemories: Memory[];
    selectedFolder: LibraryFolder;
    activeCategoryFilters: Set<MemoryPlaceCategory>;
    tabBarHeight: number;
    supportsCategoryFilter: boolean;
    hasActiveCategoryFilters: boolean;
    styles: LibraryStyles;
    selectedCustomFolder: CustomFolder | null;
    selectedMemoIds: Set<string>;
    canDeleteMemory: (memory: Memory) => boolean;
    isMemoSelectionMode: boolean;
    toggleMemoSelection: (memoryId: string) => void;
    handleClose: () => void;
    jumpToLocation: (lat: number, lng: number) => void;
}

export default function FolderMemoGrid({
    filteredFolderMemories,
    selectedFolder,
    activeCategoryFilters,
    tabBarHeight,
    supportsCategoryFilter,
    hasActiveCategoryFilters,
    styles,
    selectedCustomFolder,
    selectedMemoIds,
    canDeleteMemory,
    isMemoSelectionMode,
    toggleMemoSelection,
    handleClose,
    jumpToLocation,
}: FolderMemoGridProps) {
    const { theme } = useAppTheme();
    return (
        <FlatList
            data={filteredFolderMemories}
            numColumns={3}
            key={`memo-grid-${selectedFolder.id}-${Array.from(activeCategoryFilters).sort().join(',')}`}
            keyExtractor={(item) => item.id}
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={5}
            contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: tabBarHeight + 16, paddingTop: 0 }}
            ListEmptyComponent={
                supportsCategoryFilter && hasActiveCategoryFilters ? (
                    <View style={styles.emptyFolderCard}>
                        <Ionicons name="filter-outline" size={38} color={theme.colors.textMuted} />
                        <Text style={styles.emptyInlineTitle}>
                            No memos match this filter
                        </Text>
                        <Text style={styles.emptyInlineText}>
                            Try selecting different place types or tap All to reset.
                        </Text>
                    </View>
                ) : (
                <View style={styles.emptyFolderCard}>
                    <Ionicons name="folder-open-outline" size={38} color={theme.colors.textMuted} />
                    <Text style={styles.emptyInlineTitle}>
                        This folder is empty
                    </Text>
                    <Text style={styles.emptyInlineText}>
                        {selectedFolder.type === 'country'
                            ? 'New photos taken in this country will appear here automatically.'
                            : selectedFolder.type === 'shared-country'
                                ? 'Memos the owner saves in this country will appear here.'
                                : selectedCustomFolder?.role === 'viewer'
                                ? 'You have view-only access. Ask the owner to grant edit access if you should add photos.'
                                : 'Use Add Memos to place photos inside this library.'}
                    </Text>
                </View>
                )
            }
            renderItem={({ item, index }) => {
                const POLAROID_ROTATIONS = [-2.5, 1.8, -1.3, 2.6, -1.8, 2.2, -2.8, 1.4];
                const rotation = POLAROID_ROTATIONS[index % POLAROID_ROTATIONS.length];
                const isSelected = selectedMemoIds.has(item.id);
                const isDeletable = canDeleteMemory(item);
                return (
                    <TouchableOpacity
                        onPress={() => {
                            if (isMemoSelectionMode) {
                                if (isDeletable) {
                                    toggleMemoSelection(item.id);
                                }
                                return;
                            }
                            handleClose();
                            jumpToLocation(item.latitude, item.longitude);
                        }}
                        disabled={isMemoSelectionMode && !isDeletable}
                        style={{ flex: 1 / 3, padding: 10, opacity: isMemoSelectionMode && !isDeletable ? 0.45 : 1 }}
                    >
                        {/* Ambient (soft) shadow layer */}
                        <View style={[styles.memoGridAmbientShadow, { transform: [{ rotate: `${rotation}deg` }] }]}>
                            {/* Directional (crisp) shadow layer + polaroid body */}
                            <View style={[
                                styles.memoGridItem,
                                isMemoSelectionMode && isSelected ? styles.memoGridItemSelected : null,
                            ]}>
                                <View style={styles.memoGridImageFrame}>
                                    <ExpoImage
                                        source={{ uri: pinImageUri(item) || item.uri }}
                                        style={styles.memoGridPhoto}
                                        contentFit="cover"
                                        cachePolicy="memory-disk"
                                        allowDownscaling
                                        recyclingKey={item.thumb_uri || item.id}
                                        placeholder={PLACEHOLDER_URL}
                                    />
                                    {isMemoSelectionMode && isDeletable ? (
                                        <View style={[
                                            styles.memoSelectionBadge,
                                            isSelected ? styles.memoSelectionBadgeSelected : null,
                                        ]}>
                                            {isSelected ? (
                                                <Ionicons name="checkmark" size={14} color="white" />
                                            ) : null}
                                        </View>
                                    ) : null}
                                </View>
                                {item.title || item.placeCategory ? (
                                    <View style={styles.memoGridTitleRow}>
                                        {item.placeCategory ? (
                                            <View style={styles.memoCategoryBadge}>
                                                <PlaceCategoryIcon
                                                    category={item.placeCategory}
                                                    size={14}
                                                    color="#374151"
                                                />
                                            </View>
                                        ) : null}
                                        {item.title ? (
                                            <Text numberOfLines={1} style={styles.memoGridTitle}>
                                                {item.title}
                                            </Text>
                                        ) : null}
                                    </View>
                                ) : null}
                            </View>
                        </View>
                    </TouchableOpacity>
                );
            }}
        />
    );
}
