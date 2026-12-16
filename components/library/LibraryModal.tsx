import { useAuth } from '@/context/AuthContext';
import { useLibrariesOverlay } from '@/context/LibrariesOverlayContext';
import { type Memory } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { alertRequireSignIn } from '@/lib/requireSignInAlert';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Modal, SafeAreaView, useWindowDimensions, View } from 'react-native';
import type { LibraryFolder, AddMemosTab, LibraryModalProps } from '@/components/library/types';
import { createStyles } from '@/components/library/styles';
import { useCategoryFilters } from '@/components/library/hooks/useCategoryFilters';
import { useMemoSelection } from '@/components/library/hooks/useMemoSelection';
import { useLibraryData } from '@/components/library/hooks/useLibraryData';
import { useLibraryPlaceSearch } from '@/components/library/hooks/useLibraryPlaceSearch';
import { useLibraryVariant } from '@/components/library/hooks/useLibraryVariant';
import { useFolderViewAnimation } from '@/components/library/hooks/useFolderViewAnimation';
import { useLibrarySheet } from '@/components/library/hooks/useLibrarySheet';
import FolderLists from '@/components/library/FolderLists';
import LibraryHeader from '@/components/library/header/LibraryHeader';
import SelectedFolderView from '@/components/library/folder/SelectedFolderView';
import LibrarySheetOverlay from '@/components/library/LibrarySheetOverlay';

export default function LibraryModal({
    visible: visibleProp,
    onClose,
    enableSwipeToClose: swipeProp = false,
    memories,
    sharedLibraryMemories,
    customFolders,
    createCustomFolder,
    removeLibrary,
    shareCustomFolder,
    shareCountryFolder,
    grantLibraryEditAccess,
    addPlaceMemory,
    toggleMemoryInCustomFolder,
    addMemoriesToCustomFolder,
    updateCustomFolderCover,
    jumpToLocation,
    onShowFolderOnMap,
    deleteMemory,
    variant = 'custom',
}: LibraryModalProps) {
    const { user } = useAuth();
    const { theme } = useAppTheme();
    const {
        visible: overlayVisible,
        close: closeOverlay,
        sheetTranslateY: dismissDragY,
        sheetTravel,
    } = useLibrariesOverlay();
    const visible = visibleProp || overlayVisible;
    const enableSwipeToClose = Boolean(swipeProp) || (overlayVisible && !visibleProp);
    const tabBarHeight = useBottomTabBarHeight();
    const styles = useMemo(() => createStyles(theme.colors), [theme.colors]);
    const [selectedFolder, setSelectedFolder] = useState<LibraryFolder | null>(null);
    const [previousSelectedFolder, setPreviousSelectedFolder] = useState<LibraryFolder | null>(null);
    const [isCreateFolderVisible, setIsCreateFolderVisible] = useState(false);
    const [isAddToFolderVisible, setIsAddToFolderVisible] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [isShareLibraryVisible, setIsShareLibraryVisible] = useState(false);
    const [libraryShareRecipient, setLibraryShareRecipient] = useState('');
    const [isGrantAccessVisible, setIsGrantAccessVisible] = useState(false);
    const [grantAccessRecipient, setGrantAccessRecipient] = useState('');
    const [isLibraryActionsVisible, setIsLibraryActionsVisible] = useState(false);
    const [addMemosTab, setAddMemosTab] = useState<AddMemosTab>('saved');
    const {
        activeVariant,
        targetVariant,
        librarySegmentIndicatorStyle,
        countriesPageStyle,
        privatePageStyle,
        handleVariantChange,
    } = useLibraryVariant({
        variant,
        visible,
    });
    const {
        libraryPlaceSearchQuery,
        libraryPlaceSearchResults,
        selectedLibraryPlace,
        isSearchingLibraryPlaces,
        isAddingLibraryPlace,
        clearLibraryPlaceSearch,
        fetchLibraryPlaces,
        handleSelectLibraryPlace,
        handleAddSelectedPlaceToLibrary,
    } = useLibraryPlaceSearch({
        selectedFolder,
        addPlaceMemory,
        setAddMemosTab,
    });
    const {
        isMemoSelectionMode,
        setIsMemoSelectionMode,
        selectedMemoIds,
        setSelectedMemoIds,
        isBulkLibraryPickerVisible,
        setIsBulkLibraryPickerVisible,
        clearMemoSelectionMode,
        selectedMemoCount,
        toggleMemoSelection,
        handleBulkDeleteSelectedMemos,
        handleBulkAddToLibrary,
    } = useMemoSelection({
        deleteMemory,
        customFolders,
        addMemoriesToCustomFolder,
    });
    const {
        isCategoryFilterVisible,
        setIsCategoryFilterVisible,
        activeCategoryFilters,
        clearCategoryFilters,
        resetCategoryFilters,
        toggleCategoryFilter,
    } = useCategoryFilters();
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const {
        sheetMounted,
        usesSheet,
        gridReady,
        handleClose,
        dismissPanGesture,
        dismissAnimatedStyle,
        backdropAnimatedStyle,
    } = useLibrarySheet({
        windowHeight,
        enableSwipeToClose,
        visible,
        sheetTravel,
        dismissDragY,
        setSelectedFolder,
        setPreviousSelectedFolder,
        clearMemoSelectionMode,
        onClose,
        closeOverlay,
    });
    const libraryActionsBarWidth = Math.max(200, windowWidth - 88);
    const {
        folderViewAnimatedStyle,
    } = useFolderViewAnimation({
        selectedFolder,
    });

    const canDeleteMemory = useCallback((memory: Memory) => !memory.deletedAt && !memory.isShared, []);

    useEffect(() => {
        clearCategoryFilters();
        clearMemoSelectionMode();
    }, [clearCategoryFilters, clearMemoSelectionMode, selectedFolder?.id]);

    const {
        countryFolders,
        customLibraryFolders,
        isOwnCountryFolder,
        supportsCategoryFilter,
        selectedFolderMemories,
        deletableFolderMemories,
        categoriesInFolder,
        categoryCountsInFolder,
        filteredFolderMemories,
        curatableCustomFolders,
        hasActiveCategoryFilters,
        countrySubFolders,
        libraryManageMemories,
        selectedCustomFolder,
        canChangeCover,
        canAddMemosToFolder,
        canShareSelectedFolder,
        canGrantEditAccess,
    } = useLibraryData({
        memories,
        sharedLibraryMemories,
        customFolders,
        selectedFolder,
        canDeleteMemory,
        activeCategoryFilters,
    });

    const handleCreateFolder = async () => {
        if (!user?.id) {
            alertRequireSignIn('Sign in to create custom libraries and organize memos.');
            return;
        }
        const result = await createCustomFolder(newFolderName);

        if (!result.success) {
            Alert.alert('Folder not created', result.message || 'Please try again.');
            return;
        }

        setNewFolderName('');
        setIsCreateFolderVisible(false);
    };

    const enterMemoSelectionMode = useCallback(() => {
        setIsAddToFolderVisible(false);
        setIsLibraryActionsVisible(false);
        setIsShareLibraryVisible(false);
        setLibraryShareRecipient('');
        setIsGrantAccessVisible(false);
        setGrantAccessRecipient('');
        clearLibraryPlaceSearch();
        setIsCategoryFilterVisible(false);
        setIsBulkLibraryPickerVisible(false);
        setIsMemoSelectionMode(true);
        setSelectedMemoIds(new Set());
    }, [
        clearLibraryPlaceSearch,
        setIsBulkLibraryPickerVisible,
        setIsCategoryFilterVisible,
        setIsMemoSelectionMode,
        setSelectedMemoIds,
    ]);

    const handleRemoveSelectedLibrary = () => {
        if (!selectedFolder || selectedFolder.type === 'country') return;

        const isSharedCountry = selectedFolder.type === 'shared-country';
        const actionLabel = selectedFolder.role === 'owner' ? 'Delete' : 'Remove';
        const message = isSharedCountry
            ? 'This will remove the shared country folder from your account only.'
            : selectedFolder.role === 'owner'
                ? 'This will remove the library from your account. If other users still have access, the library will stay available for them.'
                : 'This will remove the shared library from your account only.';

        Alert.alert(
            `${actionLabel} ${isSharedCountry ? 'Folder' : 'Library'}`,
            message,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: actionLabel,
                    style: 'destructive',
                    onPress: async () => {
                        const result = await removeLibrary(selectedFolder.id);

                        if (!result.success) {
                            Alert.alert('Library not removed', result.message || 'Please try again.');
                            return;
                        }

                        setIsAddToFolderVisible(false);
                        setIsLibraryActionsVisible(false);
                        setIsShareLibraryVisible(false);
                        setLibraryShareRecipient('');
                        setIsGrantAccessVisible(false);
                        setGrantAccessRecipient('');
                        setSelectedFolder(null);
                    },
                },
            ]
        );
    };

    const handleUpdateSelectedLibraryCover = async () => {
        if (!selectedFolder || selectedFolder.type !== 'custom') return;

        const result = await updateCustomFolderCover(selectedFolder.id);
        if (!result.success && result.message) {
            Alert.alert('Cover not updated', result.message);
        }
    };

    const closeShareInvitePanel = useCallback(() => {
        setIsShareLibraryVisible(false);
        setLibraryShareRecipient('');
    }, []);

    const handleSendFolderInvite = useCallback(async () => {
        if (!selectedFolder) return;

        const recipient = libraryShareRecipient.trim();
        closeShareInvitePanel();

        if (selectedFolder.type === 'country') {
            await shareCountryFolder(recipient, selectedFolder.name);
            return;
        }
        await shareCustomFolder(recipient, selectedFolder.id);
    }, [closeShareInvitePanel, libraryShareRecipient, selectedFolder, shareCountryFolder, shareCustomFolder]);

    const openFolder = useCallback((item: LibraryFolder) => {
        setIsAddToFolderVisible(false);
        setIsLibraryActionsVisible(false);
        setIsShareLibraryVisible(false);
        setLibraryShareRecipient('');
        setIsGrantAccessVisible(false);
        setGrantAccessRecipient('');
        clearMemoSelectionMode();
        startTransition(() => {
            setSelectedFolder(item);
        });
    }, [clearMemoSelectionMode]);

    const libraryContent = (
            <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.backgroundSoft }}>
                {/* Header */}
                <LibraryHeader
                    dismissPanGesture={dismissPanGesture}
                    styles={styles}
                    isCategoryFilterVisible={isCategoryFilterVisible}
                    isMemoSelectionMode={isMemoSelectionMode}
                    supportsCategoryFilter={supportsCategoryFilter}
                    isBulkLibraryPickerVisible={isBulkLibraryPickerVisible}
                    isOwnCountryFolder={isOwnCountryFolder}
                    enableSwipeToClose={enableSwipeToClose}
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
                    handleClose={handleClose}
                    handleBulkDeleteSelectedMemos={handleBulkDeleteSelectedMemos}
                    selectedMemoCount={selectedMemoCount}
                    curatableCustomFolders={curatableCustomFolders}
                    setIsBulkLibraryPickerVisible={setIsBulkLibraryPickerVisible}
                    categoriesInFolder={categoriesInFolder}
                    setIsCategoryFilterVisible={setIsCategoryFilterVisible}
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
                    librarySegmentIndicatorStyle={librarySegmentIndicatorStyle}
                    handleVariantChange={handleVariantChange}
                    activeVariant={activeVariant}
                    targetVariant={targetVariant}
                    user={user}
                    setIsCreateFolderVisible={setIsCreateFolderVisible}
                    isCreateFolderVisible={isCreateFolderVisible}
                />

                {/* Body */}
                {!selectedFolder ? (
                    <FolderLists
                        tabBarHeight={tabBarHeight}
                        styles={styles}
                        openFolder={openFolder}
                        isCreateFolderVisible={isCreateFolderVisible}
                        newFolderName={newFolderName}
                        setNewFolderName={setNewFolderName}
                        handleCreateFolder={handleCreateFolder}
                        setIsCreateFolderVisible={setIsCreateFolderVisible}
                        activeVariant={activeVariant}
                        countriesPageStyle={countriesPageStyle}
                        countryFolders={countryFolders}
                        privatePageStyle={privatePageStyle}
                        customLibraryFolders={customLibraryFolders}
                    />
                ) : (
                    <SelectedFolderView
                        styles={styles}
                        folderViewAnimatedStyle={folderViewAnimatedStyle}
                        isOwnCountryFolder={isOwnCountryFolder}
                        isShareLibraryVisible={isShareLibraryVisible}
                        selectedFolder={selectedFolder}
                        libraryShareRecipient={libraryShareRecipient}
                        setLibraryShareRecipient={setLibraryShareRecipient}
                        handleSendFolderInvite={handleSendFolderInvite}
                        closeShareInvitePanel={closeShareInvitePanel}
                        canShareSelectedFolder={canShareSelectedFolder}
                        isGrantAccessVisible={isGrantAccessVisible}
                        canGrantEditAccess={canGrantEditAccess}
                        grantAccessRecipient={grantAccessRecipient}
                        setGrantAccessRecipient={setGrantAccessRecipient}
                        grantLibraryEditAccess={grantLibraryEditAccess}
                        setIsGrantAccessVisible={setIsGrantAccessVisible}
                        isAddToFolderVisible={isAddToFolderVisible}
                        setAddMemosTab={setAddMemosTab}
                        addMemosTab={addMemosTab}
                        libraryManageMemories={libraryManageMemories}
                        toggleMemoryInCustomFolder={toggleMemoryInCustomFolder}
                        libraryPlaceSearchQuery={libraryPlaceSearchQuery}
                        fetchLibraryPlaces={fetchLibraryPlaces}
                        clearLibraryPlaceSearch={clearLibraryPlaceSearch}
                        isSearchingLibraryPlaces={isSearchingLibraryPlaces}
                        libraryPlaceSearchResults={libraryPlaceSearchResults}
                        handleSelectLibraryPlace={handleSelectLibraryPlace}
                        selectedLibraryPlace={selectedLibraryPlace}
                        handleAddSelectedPlaceToLibrary={handleAddSelectedPlaceToLibrary}
                        isAddingLibraryPlace={isAddingLibraryPlace}
                        countrySubFolders={countrySubFolders}
                        setIsAddToFolderVisible={setIsAddToFolderVisible}
                        setIsLibraryActionsVisible={setIsLibraryActionsVisible}
                        setIsShareLibraryVisible={setIsShareLibraryVisible}
                        setPreviousSelectedFolder={setPreviousSelectedFolder}
                        setSelectedFolder={setSelectedFolder}
                        filteredFolderMemories={filteredFolderMemories}
                        activeCategoryFilters={activeCategoryFilters}
                        tabBarHeight={tabBarHeight}
                        supportsCategoryFilter={supportsCategoryFilter}
                        hasActiveCategoryFilters={hasActiveCategoryFilters}
                        selectedCustomFolder={selectedCustomFolder}
                        selectedMemoIds={selectedMemoIds}
                        canDeleteMemory={canDeleteMemory}
                        isMemoSelectionMode={isMemoSelectionMode}
                        toggleMemoSelection={toggleMemoSelection}
                        handleClose={handleClose}
                        jumpToLocation={jumpToLocation}
                    />
                )}
            </SafeAreaView>
    );

    if (enableSwipeToClose || usesSheet) {
        if (!sheetMounted) return null;
        return (
            <LibrarySheetOverlay
                styles={styles}
                visible={visible}
                backdropAnimatedStyle={backdropAnimatedStyle}
                dismissAnimatedStyle={dismissAnimatedStyle}
                gridReady={gridReady}
                libraryContent={libraryContent}
            />
        );
    }

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visible}
            onRequestClose={handleClose}
        >
            <View style={{ flex: 1, backgroundColor: theme.colors.backgroundSoft }}>
                {libraryContent}
            </View>
        </Modal>
    );
}
