import { type CustomFolder, type Memory } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { type MemoryPlaceCategory } from '@/types/memory';
import React from 'react';
import { Pressable, View } from 'react-native';
import { GestureDetector, type PanGesture } from 'react-native-gesture-handler';
import { type User } from '@supabase/supabase-js';
import type { LibraryFolder, AddMemosTab, LibraryVariant } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';
import HeaderBackButton from '@/components/library/header/HeaderBackButton';
import HeaderCreateFolderButton from '@/components/library/header/HeaderCreateFolderButton';
import VariantSegmentedControl from '@/components/library/header/VariantSegmentedControl';
import FolderHeaderActions from '@/components/library/header/FolderHeaderActions';

interface LibraryHeaderProps {
    dismissPanGesture: PanGesture;
    styles: LibraryStyles;
    isCategoryFilterVisible: boolean;
    isMemoSelectionMode: boolean;
    supportsCategoryFilter: boolean;
    isBulkLibraryPickerVisible: boolean;
    isOwnCountryFolder: boolean;
    enableSwipeToClose: boolean;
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
    handleClose: () => void;
    handleBulkDeleteSelectedMemos: () => void;
    selectedMemoCount: number;
    curatableCustomFolders: CustomFolder[];
    setIsBulkLibraryPickerVisible: React.Dispatch<React.SetStateAction<boolean>>;
    categoriesInFolder: MemoryPlaceCategory[];
    setIsCategoryFilterVisible: React.Dispatch<React.SetStateAction<boolean>>;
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
    librarySegmentIndicatorStyle: { transform: { translateX: number; }[]; };
    handleVariantChange: (nextVariant: LibraryVariant) => void;
    activeVariant: LibraryVariant;
    targetVariant: LibraryVariant;
    user: User | null;
    setIsCreateFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    isCreateFolderVisible: boolean;
}

export default function LibraryHeader({
    dismissPanGesture,
    styles,
    isCategoryFilterVisible,
    isMemoSelectionMode,
    supportsCategoryFilter,
    isBulkLibraryPickerVisible,
    isOwnCountryFolder,
    enableSwipeToClose,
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
    handleClose,
    handleBulkDeleteSelectedMemos,
    selectedMemoCount,
    curatableCustomFolders,
    setIsBulkLibraryPickerVisible,
    categoriesInFolder,
    setIsCategoryFilterVisible,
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
    librarySegmentIndicatorStyle,
    handleVariantChange,
    activeVariant,
    targetVariant,
    user,
    setIsCreateFolderVisible,
    isCreateFolderVisible,
}: LibraryHeaderProps) {
    const { theme } = useAppTheme();
    return (
        <>
                        <GestureDetector gesture={dismissPanGesture}>
                            <View style={[
                                styles.headerContainer,
                                isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter
                                    ? styles.headerContainerDropdownOpen
                                    : null,
                                isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder
                                    ? styles.headerContainerDropdownOpen
                                    : null,
                            ]}>
                                {enableSwipeToClose ? (
                                    <View style={styles.swipeHandleRow}>
                                        <View style={[styles.swipeHandle, { backgroundColor: theme.colors.handle }]} />
                                    </View>
                                ) : null}
                                <View style={styles.headerInner}>
                                <HeaderBackButton
                                    selectedFolder={selectedFolder}
                                    setIsAddToFolderVisible={setIsAddToFolderVisible}
                                    setIsLibraryActionsVisible={setIsLibraryActionsVisible}
                                    setIsShareLibraryVisible={setIsShareLibraryVisible}
                                    setLibraryShareRecipient={setLibraryShareRecipient}
                                    setIsGrantAccessVisible={setIsGrantAccessVisible}
                                    setGrantAccessRecipient={setGrantAccessRecipient}
                                    clearMemoSelectionMode={clearMemoSelectionMode}
                                    clearCategoryFilters={clearCategoryFilters}
                                    previousSelectedFolder={previousSelectedFolder}
                                    setSelectedFolder={setSelectedFolder}
                                    setPreviousSelectedFolder={setPreviousSelectedFolder}
                                    styles={styles}
                                    handleClose={handleClose}
                                />

                                <FolderHeaderActions
                                    selectedFolder={selectedFolder}
                                    styles={styles}
                                    isCategoryFilterVisible={isCategoryFilterVisible}
                                    isMemoSelectionMode={isMemoSelectionMode}
                                    supportsCategoryFilter={supportsCategoryFilter}
                                    isBulkLibraryPickerVisible={isBulkLibraryPickerVisible}
                                    isOwnCountryFolder={isOwnCountryFolder}
                                    clearMemoSelectionMode={clearMemoSelectionMode}
                                    handleBulkDeleteSelectedMemos={handleBulkDeleteSelectedMemos}
                                    selectedMemoCount={selectedMemoCount}
                                    curatableCustomFolders={curatableCustomFolders}
                                    setIsBulkLibraryPickerVisible={setIsBulkLibraryPickerVisible}
                                    categoriesInFolder={categoriesInFolder}
                                    setIsCategoryFilterVisible={setIsCategoryFilterVisible}
                                    setIsAddToFolderVisible={setIsAddToFolderVisible}
                                    setIsShareLibraryVisible={setIsShareLibraryVisible}
                                    setLibraryShareRecipient={setLibraryShareRecipient}
                                    setIsGrantAccessVisible={setIsGrantAccessVisible}
                                    setGrantAccessRecipient={setGrantAccessRecipient}
                                    setIsLibraryActionsVisible={setIsLibraryActionsVisible}
                                    hasActiveCategoryFilters={hasActiveCategoryFilters}
                                    deletableFolderMemories={deletableFolderMemories}
                                    enterMemoSelectionMode={enterMemoSelectionMode}
                                    canAddMemosToFolder={canAddMemosToFolder}
                                    setAddMemosTab={setAddMemosTab}
                                    clearLibraryPlaceSearch={clearLibraryPlaceSearch}
                                    isAddToFolderVisible={isAddToFolderVisible}
                                    isShareLibraryVisible={isShareLibraryVisible}
                                    selectedFolderMemories={selectedFolderMemories}
                                    onShowFolderOnMap={onShowFolderOnMap}
                                    isLibraryActionsVisible={isLibraryActionsVisible}
                                    libraryActionsBarWidth={libraryActionsBarWidth}
                                    canChangeCover={canChangeCover}
                                    handleUpdateSelectedLibraryCover={handleUpdateSelectedLibraryCover}
                                    canShareSelectedFolder={canShareSelectedFolder}
                                    canGrantEditAccess={canGrantEditAccess}
                                    isGrantAccessVisible={isGrantAccessVisible}
                                    handleRemoveSelectedLibrary={handleRemoveSelectedLibrary}
                                    handleBulkAddToLibrary={handleBulkAddToLibrary}
                                    resetCategoryFilters={resetCategoryFilters}
                                    activeCategoryFilters={activeCategoryFilters}
                                    toggleCategoryFilter={toggleCategoryFilter}
                                    categoryCountsInFolder={categoryCountsInFolder}
                                />

                                <VariantSegmentedControl
                                    selectedFolder={selectedFolder}
                                    styles={styles}
                                    librarySegmentIndicatorStyle={librarySegmentIndicatorStyle}
                                    handleVariantChange={handleVariantChange}
                                    activeVariant={activeVariant}
                                />

                                <HeaderCreateFolderButton
                                    targetVariant={targetVariant}
                                    selectedFolder={selectedFolder}
                                    user={user}
                                    setIsCreateFolderVisible={setIsCreateFolderVisible}
                                    styles={styles}
                                    isCreateFolderVisible={isCreateFolderVisible}
                                />
                            </View>
                        </View>
                        </GestureDetector>

                        {isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter ? (
                            <Pressable
                                style={styles.categoryFilterBackdrop}
                                onPress={() => setIsCategoryFilterVisible(false)}
                            />
                        ) : null}
                        {isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder ? (
                            <Pressable
                                style={styles.categoryFilterBackdrop}
                                onPress={() => setIsBulkLibraryPickerVisible(false)}
                            />
                        ) : null}
        </>
    );
}
