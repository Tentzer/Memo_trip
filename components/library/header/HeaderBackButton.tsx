import { useAppTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import React, { startTransition } from 'react';
import { TouchableOpacity } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface HeaderBackButtonProps {
    selectedFolder: LibraryFolder | null;
    setIsAddToFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsLibraryActionsVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsShareLibraryVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    clearMemoSelectionMode: () => void;
    clearCategoryFilters: () => void;
    previousSelectedFolder: LibraryFolder | null;
    setSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    setPreviousSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    styles: LibraryStyles;
    handleClose: () => void;
}

export default function HeaderBackButton({
    selectedFolder,
    setIsAddToFolderVisible,
    setIsLibraryActionsVisible,
    setIsShareLibraryVisible,
    setLibraryShareRecipient,
    setIsGrantAccessVisible,
    setGrantAccessRecipient,
    clearMemoSelectionMode,
    clearCategoryFilters,
    previousSelectedFolder,
    setSelectedFolder,
    setPreviousSelectedFolder,
    styles,
    handleClose,
}: HeaderBackButtonProps) {
    const { theme } = useAppTheme();
    return (
        selectedFolder ? (
            <TouchableOpacity
                onPress={() => {
                    setIsAddToFolderVisible(false);
                    setIsLibraryActionsVisible(false);
                    setIsShareLibraryVisible(false);
                    setLibraryShareRecipient('');
                    setIsGrantAccessVisible(false);
                    setGrantAccessRecipient('');
                    clearMemoSelectionMode();
                    clearCategoryFilters();
                    startTransition(() => {
                        if (previousSelectedFolder) {
                            setSelectedFolder(previousSelectedFolder);
                            setPreviousSelectedFolder(null);
                        } else {
                            setSelectedFolder(null);
                        }
                    });
                }}
                style={styles.backButton}
            >
                <Ionicons name="chevron-back" size={22} color={theme.colors.accent} />
            </TouchableOpacity>
        ) : (
            <TouchableOpacity onPress={handleClose} style={styles.backButton}>
                <Ionicons name="chevron-back" size={22} color={theme.colors.accent} />
            </TouchableOpacity>
        )
    );
}
