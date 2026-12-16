import { type CustomFolder, type Memory } from '@/context/MemoryContext';
import { type MemoryPlaceCategory } from '@/types/memory';
import React from 'react';
import { View } from 'react-native';
import type { LibraryFolder, AddMemosTab } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';
import MemoSelectionActions from '@/components/library/header/MemoSelectionActions';
import FolderActionButtons from '@/components/library/header/FolderActionButtons';
import LibraryActionChips from '@/components/library/header/LibraryActionChips';
import BulkLibraryPickerDropdown from '@/components/library/header/BulkLibraryPickerDropdown';
import CategoryFilterDropdown from '@/components/library/header/CategoryFilterDropdown';

interface FolderHeaderActionsProps {
    selectedFolder: LibraryFolder | null;
    styles: LibraryStyles;
    isCategoryFilterVisible: boolean;
    isMemoSelectionMode: boolean;
    supportsCategoryFilter: boolean;
    isBulkLibraryPickerVisible: boolean;
    isOwnCountryFolder: boolean;
    clearMemoSelectionMode: () => void;
    handleBulkDeleteSelectedMemos: () => void;
    selectedMemoCount: number;
    curatableCustomFolders: CustomFolder[];
    setIsBulkLibraryPickerVisible: React.Dispatch<React.SetStateAction<boolean>>;
    categoriesInFolder: MemoryPlaceCategory[];
    setIsCategoryFilterVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsAddToFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsShareLibraryVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsLibraryActionsVisible: React.Dispatch<React.SetStateAction<boolean>>;
    hasActiveCategoryFilters: boolean;
    deletableFolderMemories: Memory[];
    enterMemoSelectionMode: () => void;
    canAddMemosToFolder: boolean;
    setAddMemosTab: React.Dispatch<React.SetStateAction<AddMemosTab>>;
    clearLibraryPlaceSearch: () => void;
    isAddToFolderVisible: boolean;
    isShareLibraryVisible: boolean;
    selectedFolderMemories: Memory[];
    onShowFolderOnMap: (folderId: string, folderType: "country" | "custom", folderName: string) => void;
    isLibraryActionsVisible: boolean;
    libraryActionsBarWidth: number;
    canChangeCover: boolean;
    handleUpdateSelectedLibraryCover: () => Promise<void>;
    canShareSelectedFolder: boolean;
    canGrantEditAccess: boolean;
    isGrantAccessVisible: boolean;
    handleRemoveSelectedLibrary: () => void;
    handleBulkAddToLibrary: (folderId: string) => Promise<void>;
    resetCategoryFilters: () => void;
    activeCategoryFilters: Set<MemoryPlaceCategory>;
    toggleCategoryFilter: (category: MemoryPlaceCategory) => void;
    categoryCountsInFolder: Map<MemoryPlaceCategory, number>;
}

export default function FolderHeaderActions({
    selectedFolder,
    styles,
    isCategoryFilterVisible,
    isMemoSelectionMode,
    supportsCategoryFilter,
    isBulkLibraryPickerVisible,
    isOwnCountryFolder,
    clearMemoSelectionMode,
    handleBulkDeleteSelectedMemos,
    selectedMemoCount,
    curatableCustomFolders,
    setIsBulkLibraryPickerVisible,
    categoriesInFolder,
    setIsCategoryFilterVisible,
    setIsAddToFolderVisible,
    setIsShareLibraryVisible,
    setLibraryShareRecipient,
    setIsGrantAccessVisible,
    setGrantAccessRecipient,
    setIsLibraryActionsVisible,
    hasActiveCategoryFilters,
    deletableFolderMemories,
    enterMemoSelectionMode,
    canAddMemosToFolder,
    setAddMemosTab,
    clearLibraryPlaceSearch,
    isAddToFolderVisible,
    isShareLibraryVisible,
    selectedFolderMemories,
    onShowFolderOnMap,
    isLibraryActionsVisible,
    libraryActionsBarWidth,
    canChangeCover,
    handleUpdateSelectedLibraryCover,
    canShareSelectedFolder,
    canGrantEditAccess,
    isGrantAccessVisible,
    handleRemoveSelectedLibrary,
    handleBulkAddToLibrary,
    resetCategoryFilters,
    activeCategoryFilters,
    toggleCategoryFilter,
    categoryCountsInFolder,
}: FolderHeaderActionsProps) {
    return (
        selectedFolder ? (
            <View style={[
                styles.actionsContainer,
                isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter
                    ? styles.actionsContainerDropdownOpen
                    : null,
                isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder
                    ? styles.actionsContainerDropdownOpen
                    : null,
            ]}>
                {isMemoSelectionMode && isOwnCountryFolder ? (
                    <MemoSelectionActions
                        styles={styles}
                        clearMemoSelectionMode={clearMemoSelectionMode}
                        handleBulkDeleteSelectedMemos={handleBulkDeleteSelectedMemos}
                        selectedMemoCount={selectedMemoCount}
                        curatableCustomFolders={curatableCustomFolders}
                        setIsBulkLibraryPickerVisible={setIsBulkLibraryPickerVisible}
                        isBulkLibraryPickerVisible={isBulkLibraryPickerVisible}
                    />
                ) : (
                <FolderActionButtons
                    styles={styles}
                    supportsCategoryFilter={supportsCategoryFilter}
                    categoriesInFolder={categoriesInFolder}
                    setIsCategoryFilterVisible={setIsCategoryFilterVisible}
                    setIsAddToFolderVisible={setIsAddToFolderVisible}
                    setIsShareLibraryVisible={setIsShareLibraryVisible}
                    setLibraryShareRecipient={setLibraryShareRecipient}
                    setIsGrantAccessVisible={setIsGrantAccessVisible}
                    setGrantAccessRecipient={setGrantAccessRecipient}
                    setIsLibraryActionsVisible={setIsLibraryActionsVisible}
                    isCategoryFilterVisible={isCategoryFilterVisible}
                    hasActiveCategoryFilters={hasActiveCategoryFilters}
                    isOwnCountryFolder={isOwnCountryFolder}
                    deletableFolderMemories={deletableFolderMemories}
                    enterMemoSelectionMode={enterMemoSelectionMode}
                    canAddMemosToFolder={canAddMemosToFolder}
                    setAddMemosTab={setAddMemosTab}
                    clearLibraryPlaceSearch={clearLibraryPlaceSearch}
                    isAddToFolderVisible={isAddToFolderVisible}
                    isShareLibraryVisible={isShareLibraryVisible}
                    selectedFolderMemories={selectedFolderMemories}
                    onShowFolderOnMap={onShowFolderOnMap}
                    selectedFolder={selectedFolder}
                />
                )}
                <LibraryActionChips
                    selectedFolder={selectedFolder}
                    isLibraryActionsVisible={isLibraryActionsVisible}
                    isMemoSelectionMode={isMemoSelectionMode}
                    styles={styles}
                    libraryActionsBarWidth={libraryActionsBarWidth}
                    canChangeCover={canChangeCover}
                    handleUpdateSelectedLibraryCover={handleUpdateSelectedLibraryCover}
                    canShareSelectedFolder={canShareSelectedFolder}
                    setIsGrantAccessVisible={setIsGrantAccessVisible}
                    setGrantAccessRecipient={setGrantAccessRecipient}
                    setIsAddToFolderVisible={setIsAddToFolderVisible}
                    setIsShareLibraryVisible={setIsShareLibraryVisible}
                    isShareLibraryVisible={isShareLibraryVisible}
                    canGrantEditAccess={canGrantEditAccess}
                    setLibraryShareRecipient={setLibraryShareRecipient}
                    isGrantAccessVisible={isGrantAccessVisible}
                    handleRemoveSelectedLibrary={handleRemoveSelectedLibrary}
                />
                <BulkLibraryPickerDropdown
                    isBulkLibraryPickerVisible={isBulkLibraryPickerVisible}
                    isMemoSelectionMode={isMemoSelectionMode}
                    isOwnCountryFolder={isOwnCountryFolder}
                    styles={styles}
                    curatableCustomFolders={curatableCustomFolders}
                    handleBulkAddToLibrary={handleBulkAddToLibrary}
                />
                <CategoryFilterDropdown
                    isCategoryFilterVisible={isCategoryFilterVisible}
                    isMemoSelectionMode={isMemoSelectionMode}
                    supportsCategoryFilter={supportsCategoryFilter}
                    styles={styles}
                    resetCategoryFilters={resetCategoryFilters}
                    hasActiveCategoryFilters={hasActiveCategoryFilters}
                    categoriesInFolder={categoriesInFolder}
                    activeCategoryFilters={activeCategoryFilters}
                    toggleCategoryFilter={toggleCategoryFilter}
                    categoryCountsInFolder={categoryCountsInFolder}
                />
            </View>
        ) : null
    );
}
