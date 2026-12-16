import { type CustomFolder, type Memory } from '@/context/MemoryContext';
import { belongsToCountryFolders, countryFolderName } from '@/lib/countryFolder';
import { MEMORY_PLACE_CATEGORIES } from '@/lib/placeCategory';
import { type MemoryPlaceCategory } from '@/types/memory';
import { useMemo } from 'react';
import { UNKNOWN_LOCATION } from '@/components/library/constants';
import type { LibraryFolder } from '@/components/library/types';

interface UseLibraryDataArgs {
    memories: Memory[];
    sharedLibraryMemories: Memory[];
    customFolders: CustomFolder[];
    selectedFolder: LibraryFolder | null;
    canDeleteMemory: (memory: Memory) => boolean;
    activeCategoryFilters: Set<MemoryPlaceCategory>;
}

export function useLibraryData({
    memories,
    sharedLibraryMemories,
    customFolders,
    selectedFolder,
    canDeleteMemory,
    activeCategoryFilters,
}: UseLibraryDataArgs) {
    const visiblePersonalMemories = useMemo(
        () => memories.filter(memory => !memory.deletedAt),
        [memories]
    );

    const sortedVisibleMemories = useMemo(
        () =>
            [...visiblePersonalMemories].sort(
                (a, b) => (b.created_at < a.created_at ? -1 : b.created_at > a.created_at ? 1 : 0)
            ),
        [visiblePersonalMemories]
    );

    const libraryMemoriesByCustomFolder = useMemo(() => {
        const foldersByMemory = new Map<string, Memory>();
        [...visiblePersonalMemories, ...sharedLibraryMemories.filter(memory => !memory.deletedAt)].forEach(memory => {
            foldersByMemory.set(memory.id, memory);
        });

        const map = new Map<string, Memory[]>();
        foldersByMemory.forEach(memory => {
            memory.customFolderIds.forEach(folderId => {
                const existing = map.get(folderId);
                if (existing) existing.push(memory);
                else map.set(folderId, [memory]);
            });
        });

        map.forEach((folderMemories, folderId) => {
            map.set(
                folderId,
                folderMemories.sort(
                    (a, b) => (b.created_at < a.created_at ? -1 : b.created_at > a.created_at ? 1 : 0)
                )
            );
        });

        return map;
    }, [sharedLibraryMemories, visiblePersonalMemories]);

    // Pre-built index so selecting a country folder is O(1) instead of O(N).
    const memoriesByCountry = useMemo(() => {
        const map = new Map<string, Memory[]>();
        sortedVisibleMemories.forEach(m => {
            if (!belongsToCountryFolders(m)) return;
            const key = countryFolderName(m);
            const existing = map.get(key);
            if (existing) existing.push(m);
            else map.set(key, [m]);
        });
        return map;
    }, [sortedVisibleMemories]);

    /** Country folders others shared with you; their memos arrive through a mirror library. */
    const sharedCountryFolders = useMemo(
        () => customFolders
            .filter(folder => !!folder.countryShareOf && folder.isShared)
            .map(folder => ({
                id: folder.id,
                name: folder.countryShareOf as string,
                type: 'shared-country' as const,
                owner_id: folder.owner_id,
                role: folder.role,
                isShared: true,
                memoCount: libraryMemoriesByCustomFolder.get(folder.id)?.length ?? 0,
            })),
        [customFolders, libraryMemoriesByCustomFolder],
    );

    const countryFolders = useMemo((): LibraryFolder[] => {
        const folderCounts = new Map<string, number>();

        sortedVisibleMemories.forEach(memory => {
            if (!belongsToCountryFolders(memory)) return;
            const name = countryFolderName(memory);
            folderCounts.set(name, (folderCounts.get(name) || 0) + 1);
        });

        const ownFolders: LibraryFolder[] = Array.from(folderCounts.entries())
            .filter(([, count]) => count > 0)
            .map(([name, memoCount]) => ({
                id: `country-${name.toLowerCase()}`,
                name,
                type: 'country' as const,
                memoCount,
            }));

        return [...ownFolders, ...sharedCountryFolders].sort((a, b) => a.name.localeCompare(b.name));
    }, [sharedCountryFolders, sortedVisibleMemories]);

    const customLibraryFolders = useMemo(
        () => {
            const folders = customFolders
                .filter(folder => !folder.countryShareOf)
                .map(folder => ({
                    id: folder.id,
                    name: folder.name,
                    type: 'custom' as const,
                    owner_id: folder.owner_id,
                    role: folder.role,
                    isShared: folder.isShared,
                    coverImageUrl: folder.coverImageUrl,
                    memoCount: libraryMemoriesByCustomFolder.get(folder.id)?.length ?? 0,
                }))
                .sort((a, b) => a.name.localeCompare(b.name));

            return folders;
        },
        [customFolders, libraryMemoriesByCustomFolder]
    );

    const isOwnCountryFolder = selectedFolder?.type === 'country';
    const isSharedCountryFolder = selectedFolder?.type === 'shared-country';
    /** Place-category chips make sense for any country folder, owned or shared. */
    const supportsCategoryFilter = isOwnCountryFolder || isSharedCountryFolder;

    const selectedFolderMemories = useMemo(() => {
        if (!selectedFolder) return [];

        if (selectedFolder.type === 'country') {
            return memoriesByCountry.get(selectedFolder.name) ?? [];
        }

        return libraryMemoriesByCustomFolder.get(selectedFolder.id) ?? [];
    }, [selectedFolder, memoriesByCountry, libraryMemoriesByCustomFolder]);

    const deletableFolderMemories = useMemo(
        () => selectedFolderMemories.filter(canDeleteMemory),
        [canDeleteMemory, selectedFolderMemories]
    );

    const categoriesInFolder = useMemo(() => {
        const counts = new Map<MemoryPlaceCategory, number>();
        selectedFolderMemories.forEach((memory) => {
            if (!memory.placeCategory) return;
            counts.set(memory.placeCategory, (counts.get(memory.placeCategory) ?? 0) + 1);
        });
        return MEMORY_PLACE_CATEGORIES.filter((category) => (counts.get(category) ?? 0) > 0);
    }, [selectedFolderMemories]);

    const categoryCountsInFolder = useMemo(() => {
        const counts = new Map<MemoryPlaceCategory, number>();
        selectedFolderMemories.forEach((memory) => {
            if (!memory.placeCategory) return;
            counts.set(memory.placeCategory, (counts.get(memory.placeCategory) ?? 0) + 1);
        });
        return counts;
    }, [selectedFolderMemories]);

    const filteredFolderMemories = useMemo(() => {
        if (!supportsCategoryFilter || activeCategoryFilters.size === 0) {
            return selectedFolderMemories;
        }
        return selectedFolderMemories.filter(
            (memory) => memory.placeCategory && activeCategoryFilters.has(memory.placeCategory),
        );
    }, [activeCategoryFilters, supportsCategoryFilter, selectedFolderMemories]);

    const curatableCustomFolders = useMemo(
        () => customFolders.filter(
            folder => !folder.countryShareOf && (folder.role === 'owner' || folder.role === 'editor')
        ),
        [customFolders],
    );

    const hasActiveCategoryFilters = activeCategoryFilters.size > 0;

    const countrySubFolders = useMemo(() => {
        if (!selectedFolder || selectedFolder.type !== 'country') return [];

        const customLibraryFolderToMemoNumberMap = new Map<string, number>();

        customLibraryFolders.forEach(folder => {
            const matchingCountryMemoCount = (libraryMemoriesByCustomFolder.get(folder.id) ?? []).filter(
                memory => {
                    const countryName = memory.country || UNKNOWN_LOCATION;
                    return countryName !== UNKNOWN_LOCATION && countryName === selectedFolder.name;
                }
            ).length;

            if (matchingCountryMemoCount > 0) {
                customLibraryFolderToMemoNumberMap.set(
                    folder.id,
                    matchingCountryMemoCount
                );
            }
        });

        return customLibraryFolders
            .filter(folder => customLibraryFolderToMemoNumberMap.has(folder.id))
            .map(folder => ({
                ...folder,
                memoCount: customLibraryFolderToMemoNumberMap.get(folder.id) || 0,
            }));
    }, [customLibraryFolders, libraryMemoriesByCustomFolder, selectedFolder]);

    const libraryManageMemories = useMemo(() => {
        if (selectedFolder?.type !== 'custom') {
            return sortedVisibleMemories;
        }

        const mergedById = new Map<string, Memory>();
        [...sortedVisibleMemories, ...(libraryMemoriesByCustomFolder.get(selectedFolder.id) ?? [])].forEach(memory => {
            mergedById.set(memory.id, memory);
        });

        return Array.from(mergedById.values()).sort(
            (a, b) => (b.created_at < a.created_at ? -1 : b.created_at > a.created_at ? 1 : 0)
        );
    }, [selectedFolder, sortedVisibleMemories, libraryMemoriesByCustomFolder]);

    const selectedCustomFolder = useMemo(
        () => (
            selectedFolder?.type === 'custom'
                ? customFolders.find(folder => folder.id === selectedFolder.id) ?? null
                : null
        ),
        [customFolders, selectedFolder]
    );

    const canChangeCover = selectedCustomFolder?.role === 'owner';
    const canAddMemosToFolder =
        selectedCustomFolder?.role === 'owner' || selectedCustomFolder?.role === 'editor';
    const canShareSelectedFolder = selectedCustomFolder?.role === 'owner';
    const canGrantEditAccess = selectedCustomFolder?.role === 'owner';

    return { countryFolders, customLibraryFolders, isOwnCountryFolder, supportsCategoryFilter, selectedFolderMemories, deletableFolderMemories, categoriesInFolder, categoryCountsInFolder, filteredFolderMemories, curatableCustomFolders, hasActiveCategoryFilters, countrySubFolders, libraryManageMemories, selectedCustomFolder, canChangeCover, canAddMemosToFolder, canShareSelectedFolder, canGrantEditAccess };
}
