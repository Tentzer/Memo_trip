import { type CustomFolder } from '@/context/MemoryContext';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

interface UseMemoSelectionArgs {
    deleteMemory: (memoryId: string) => void;
    customFolders: CustomFolder[];
    addMemoriesToCustomFolder: (memoryIds: string[], folderId: string) => Promise<{ added: number; skipped: number; error?: string | undefined; }>;
}

export function useMemoSelection({
    deleteMemory,
    customFolders,
    addMemoriesToCustomFolder,
}: UseMemoSelectionArgs) {
    const [isMemoSelectionMode, setIsMemoSelectionMode] = useState(false);
    const [selectedMemoIds, setSelectedMemoIds] = useState<Set<string>>(() => new Set());

    const [isBulkLibraryPickerVisible, setIsBulkLibraryPickerVisible] = useState(false);

    const clearMemoSelectionMode = useCallback(() => {
        setIsMemoSelectionMode(false);
        setSelectedMemoIds(new Set());
        setIsBulkLibraryPickerVisible(false);
    }, []);

    const selectedMemoCount = selectedMemoIds.size;

    const toggleMemoSelection = useCallback((memoryId: string) => {
        setSelectedMemoIds((previous) => {
            const next = new Set(previous);
            if (next.has(memoryId)) {
                next.delete(memoryId);
            } else {
                next.add(memoryId);
            }
            return next;
        });
    }, []);

    const handleBulkDeleteSelectedMemos = useCallback(() => {
        const ids = Array.from(selectedMemoIds);
        if (ids.length === 0) return;

        Alert.alert(
            'Archive memos',
            `Remove ${ids.length} memo${ids.length === 1 ? '' : 's'} from your main map and country folders? They will stay in any libraries that still include them.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        ids.forEach((id) => deleteMemory(id));
                        clearMemoSelectionMode();
                    },
                },
            ]
        );
    }, [clearMemoSelectionMode, deleteMemory, selectedMemoIds]);

    const handleBulkAddToLibrary = useCallback(async (folderId: string) => {
        const ids = Array.from(selectedMemoIds);
        if (ids.length === 0) return;

        const folder = customFolders.find(item => item.id === folderId);
        const result = await addMemoriesToCustomFolder(ids, folderId);
        setIsBulkLibraryPickerVisible(false);

        if (result.error) {
            Alert.alert('Could not add memos', result.error);
            return;
        }

        if (result.added > 0) {
            const skippedNote = result.skipped > 0
                ? ` ${result.skipped} were already in the library or skipped.`
                : '';
            Alert.alert(
                'Added to library',
                `Added ${result.added} memo${result.added === 1 ? '' : 's'} to ${folder?.name ?? 'library'}.${skippedNote}`,
            );
            clearMemoSelectionMode();
            return;
        }

        Alert.alert('Nothing to add', 'Selected memos are already in that library.');
    }, [addMemoriesToCustomFolder, clearMemoSelectionMode, customFolders, selectedMemoIds]);

    return { isMemoSelectionMode, setIsMemoSelectionMode, selectedMemoIds, setSelectedMemoIds, isBulkLibraryPickerVisible, setIsBulkLibraryPickerVisible, clearMemoSelectionMode, selectedMemoCount, toggleMemoSelection, handleBulkDeleteSelectedMemos, handleBulkAddToLibrary };
}
