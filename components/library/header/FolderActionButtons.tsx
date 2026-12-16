import { type Memory } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { type MemoryPlaceCategory } from '@/types/memory';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Alert, TouchableOpacity, View } from 'react-native';
import type { LibraryFolder, AddMemosTab } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface FolderActionButtonsProps {
    styles: LibraryStyles;
    supportsCategoryFilter: boolean;
    categoriesInFolder: MemoryPlaceCategory[];
    setIsCategoryFilterVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsAddToFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsShareLibraryVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsLibraryActionsVisible: React.Dispatch<React.SetStateAction<boolean>>;
    isCategoryFilterVisible: boolean;
    hasActiveCategoryFilters: boolean;
    isOwnCountryFolder: boolean;
    deletableFolderMemories: Memory[];
    enterMemoSelectionMode: () => void;
    canAddMemosToFolder: boolean;
    setAddMemosTab: React.Dispatch<React.SetStateAction<AddMemosTab>>;
    clearLibraryPlaceSearch: () => void;
    isAddToFolderVisible: boolean;
    isShareLibraryVisible: boolean;
    selectedFolderMemories: Memory[];
    onShowFolderOnMap: (folderId: string, folderType: "country" | "custom", folderName: string) => void;
    selectedFolder: LibraryFolder;
}

export default function FolderActionButtons({
    styles,
    supportsCategoryFilter,
    categoriesInFolder,
    setIsCategoryFilterVisible,
    setIsAddToFolderVisible,
    setIsShareLibraryVisible,
    setLibraryShareRecipient,
    setIsGrantAccessVisible,
    setGrantAccessRecipient,
    setIsLibraryActionsVisible,
    isCategoryFilterVisible,
    hasActiveCategoryFilters,
    isOwnCountryFolder,
    deletableFolderMemories,
    enterMemoSelectionMode,
    canAddMemosToFolder,
    setAddMemosTab,
    clearLibraryPlaceSearch,
    isAddToFolderVisible,
    isShareLibraryVisible,
    selectedFolderMemories,
    onShowFolderOnMap,
    selectedFolder,
}: FolderActionButtonsProps) {
    const { theme } = useAppTheme();
    return (
        <View style={styles.headerIconRow}>
            {supportsCategoryFilter && categoriesInFolder.length > 0 ? (
                <TouchableOpacity
                    onPress={() => {
                        setIsCategoryFilterVisible((previous) => {
                            const next = !previous;
                            if (next) {
                                setIsAddToFolderVisible(false);
                                setIsShareLibraryVisible(false);
                                setLibraryShareRecipient('');
                                setIsGrantAccessVisible(false);
                                setGrantAccessRecipient('');
                                setIsLibraryActionsVisible(false);
                            }
                            return next;
                        });
                    }}
                    style={[
                        styles.folderActionButton,
                        {
                            backgroundColor:
                                isCategoryFilterVisible || hasActiveCategoryFilters
                                    ? '#0284c7'
                                    : '#2563eb',
                        },
                    ]}
                >
                    <Ionicons name="filter-outline" size={20} color="white" />
                </TouchableOpacity>
            ) : null}
            {isOwnCountryFolder && deletableFolderMemories.length > 0 ? (
                <TouchableOpacity
                    onPress={enterMemoSelectionMode}
                    style={styles.folderActionButton}
                >
                    <Ionicons name="create-outline" size={20} color="white" />
                </TouchableOpacity>
            ) : null}
            {canAddMemosToFolder ? (
                <TouchableOpacity
                    onPress={() => {
                        setIsShareLibraryVisible(false);
                        setLibraryShareRecipient('');
                        setIsGrantAccessVisible(false);
                        setGrantAccessRecipient('');
                        setIsAddToFolderVisible(prev => {
                            const next = !prev;
                            if (!next) {
                                setAddMemosTab('saved');
                                clearLibraryPlaceSearch();
                            }
                            return next;
                        });
                    }}
                    style={[
                        styles.folderActionButton,
                        { backgroundColor: isAddToFolderVisible ? '#0284c7' : '#0ea5e9' },
                    ]}
                >
                    <Ionicons name={isAddToFolderVisible ? 'close' : 'add'} size={20} color="white" />
                </TouchableOpacity>
            ) : null}
            {isOwnCountryFolder ? (
                <TouchableOpacity
                    onPress={() => {
                        setIsCategoryFilterVisible(false);
                        setIsShareLibraryVisible(prev => !prev);
                    }}
                    style={[
                        styles.folderActionButton,
                        { backgroundColor: isShareLibraryVisible ? '#1e40af' : '#1d4ed8' },
                    ]}
                >
                    <Ionicons name="share-social-outline" size={20} color="white" />
                </TouchableOpacity>
            ) : null}
            <TouchableOpacity
                onPress={() => {
                    if (selectedFolderMemories.length === 0) {
                        Alert.alert('No memos yet', 'This folder has no memos to show on the map.');
                        return;
                    }
                    onShowFolderOnMap(
                        selectedFolder.id,
                        selectedFolder.type === 'country' ? 'country' : 'custom',
                        selectedFolder.name,
                    );
                }}
                style={styles.folderActionButton}
            >
                <Ionicons name="map-outline" size={20} color="white" />
            </TouchableOpacity>
            {selectedFolder.type !== 'country' ? (
                <TouchableOpacity
                    onPress={() => {
                        setIsLibraryActionsVisible(previous => {
                            const next = !previous;
                            if (!next) {
                                setIsAddToFolderVisible(false);
                                setIsShareLibraryVisible(false);
                                setLibraryShareRecipient('');
                                setIsGrantAccessVisible(false);
                                setGrantAccessRecipient('');
                            }
                            return next;
                        });
                    }}
                    style={styles.iconButton}
                >
                    <Ionicons name="settings-outline" size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
            ) : null}
        </View>
    );
}
