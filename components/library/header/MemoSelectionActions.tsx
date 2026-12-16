import { type CustomFolder } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, TouchableOpacity, View } from 'react-native';
import { type LibraryStyles } from '@/components/library/styles';

interface MemoSelectionActionsProps {
    styles: LibraryStyles;
    clearMemoSelectionMode: () => void;
    handleBulkDeleteSelectedMemos: () => void;
    selectedMemoCount: number;
    curatableCustomFolders: CustomFolder[];
    setIsBulkLibraryPickerVisible: React.Dispatch<React.SetStateAction<boolean>>;
    isBulkLibraryPickerVisible: boolean;
}

export default function MemoSelectionActions({
    styles,
    clearMemoSelectionMode,
    handleBulkDeleteSelectedMemos,
    selectedMemoCount,
    curatableCustomFolders,
    setIsBulkLibraryPickerVisible,
    isBulkLibraryPickerVisible,
}: MemoSelectionActionsProps) {
    const { theme } = useAppTheme();
    return (
        <View style={styles.headerIconRow}>
            <TouchableOpacity
                onPress={clearMemoSelectionMode}
                style={styles.iconButton}
                hitSlop={8}
            >
                <Ionicons name="close" size={22} color={theme.colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
                onPress={handleBulkDeleteSelectedMemos}
                disabled={selectedMemoCount === 0}
                style={[
                    styles.folderActionButton,
                    {
                        backgroundColor: selectedMemoCount > 0 ? '#dc2626' : '#94a3b8',
                    },
                ]}
                hitSlop={8}
            >
                <Ionicons name="trash-outline" size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
                onPress={() => {
                    if (curatableCustomFolders.length === 0) {
                        Alert.alert(
                            'No libraries yet',
                            'Create a private library first, then you can add memos to it.',
                        );
                        return;
                    }
                    setIsBulkLibraryPickerVisible(previous => !previous);
                }}
                disabled={selectedMemoCount === 0}
                style={[
                    styles.folderActionButton,
                    {
                        backgroundColor:
                            isBulkLibraryPickerVisible || selectedMemoCount > 0
                                ? '#0284c7'
                                : '#94a3b8',
                    },
                ]}
                hitSlop={8}
            >
                <Ionicons name="folder-outline" size={20} color="white" />
            </TouchableOpacity>
        </View>
    );
}
