import { type CustomFolder, type Memory } from '@/context/MemoryContext';
import { type GooglePlaceDetails, type PlacePrediction } from '@/lib/googlePlaces';
import { type MemoryPlaceCategory } from '@/types/memory';
import React, { useMemo } from 'react';
import { Animated } from 'react-native';
import type { LibraryFolder, AddMemosTab } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';
import OwnCountryShareSection from '@/components/library/folder/OwnCountryShareSection';
import CustomFolderPanels from '@/components/library/folder/CustomFolderPanels';
import CountrySubFolders from '@/components/library/folder/CountrySubFolders';
import FolderMemoGrid from '@/components/library/folder/FolderMemoGrid';

interface SelectedFolderViewProps {
    styles: LibraryStyles;
    folderViewAnimatedStyle: { opacity: Animated.Value; transform: { translateY: Animated.AnimatedInterpolation<number> }[] };
    isOwnCountryFolder: boolean;
    isShareLibraryVisible: boolean;
    selectedFolder: LibraryFolder;
    libraryShareRecipient: string;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    handleSendFolderInvite: () => Promise<void>;
    closeShareInvitePanel: () => void;
    canShareSelectedFolder: boolean;
    isGrantAccessVisible: boolean;
    canGrantEditAccess: boolean;
    grantAccessRecipient: string;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    grantLibraryEditAccess: (recipientInput: string, folderId: string) => Promise<void>;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
    isAddToFolderVisible: boolean;
    setAddMemosTab: React.Dispatch<React.SetStateAction<AddMemosTab>>;
    addMemosTab: AddMemosTab;
    libraryManageMemories: Memory[];
    toggleMemoryInCustomFolder: (memoryId: string, folderId: string) => Promise<void>;
    libraryPlaceSearchQuery: string;
    fetchLibraryPlaces: (text: string) => void;
    clearLibraryPlaceSearch: () => void;
    isSearchingLibraryPlaces: boolean;
    libraryPlaceSearchResults: PlacePrediction[];
    handleSelectLibraryPlace: (prediction: PlacePrediction) => Promise<void>;
    selectedLibraryPlace: GooglePlaceDetails | null;
    handleAddSelectedPlaceToLibrary: () => Promise<void>;
    isAddingLibraryPlace: boolean;
    countrySubFolders: LibraryFolder[];
    setIsAddToFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsLibraryActionsVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsShareLibraryVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setPreviousSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    setSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    filteredFolderMemories: Memory[];
    activeCategoryFilters: Set<MemoryPlaceCategory>;
    tabBarHeight: number;
    supportsCategoryFilter: boolean;
    hasActiveCategoryFilters: boolean;
    selectedCustomFolder: CustomFolder | null;
    selectedMemoIds: Set<string>;
    canDeleteMemory: (memory: Memory) => boolean;
    isMemoSelectionMode: boolean;
    toggleMemoSelection: (memoryId: string) => void;
    handleClose: () => void;
    jumpToLocation: (lat: number, lng: number) => void;
}

export default function SelectedFolderView({
    styles,
    folderViewAnimatedStyle,
    isOwnCountryFolder,
    isShareLibraryVisible,
    selectedFolder,
    libraryShareRecipient,
    setLibraryShareRecipient,
    handleSendFolderInvite,
    closeShareInvitePanel,
    canShareSelectedFolder,
    isGrantAccessVisible,
    canGrantEditAccess,
    grantAccessRecipient,
    setGrantAccessRecipient,
    grantLibraryEditAccess,
    setIsGrantAccessVisible,
    isAddToFolderVisible,
    setAddMemosTab,
    addMemosTab,
    libraryManageMemories,
    toggleMemoryInCustomFolder,
    libraryPlaceSearchQuery,
    fetchLibraryPlaces,
    clearLibraryPlaceSearch,
    isSearchingLibraryPlaces,
    libraryPlaceSearchResults,
    handleSelectLibraryPlace,
    selectedLibraryPlace,
    handleAddSelectedPlaceToLibrary,
    isAddingLibraryPlace,
    countrySubFolders,
    setIsAddToFolderVisible,
    setIsLibraryActionsVisible,
    setIsShareLibraryVisible,
    setPreviousSelectedFolder,
    setSelectedFolder,
    filteredFolderMemories,
    activeCategoryFilters,
    tabBarHeight,
    supportsCategoryFilter,
    hasActiveCategoryFilters,
    selectedCustomFolder,
    selectedMemoIds,
    canDeleteMemory,
    isMemoSelectionMode,
    toggleMemoSelection,
    handleClose,
    jumpToLocation,
}: SelectedFolderViewProps) {
    const shareInvitePanelStyles = useMemo(() => ({
        panelCard: styles.panelCard,
        panelInlineTitle: styles.panelInlineTitle,
        recipientInput: styles.folderNameInput,
        sendButton: styles.sendInviteButton,
        cancelButton: styles.secondaryButton,
        cancelButtonText: styles.secondaryButtonText,
    }), [styles]);

    return (
        <Animated.View style={[styles.selectedFolderView, folderViewAnimatedStyle]}>
            <OwnCountryShareSection
                isOwnCountryFolder={isOwnCountryFolder}
                isShareLibraryVisible={isShareLibraryVisible}
                selectedFolder={selectedFolder}
                libraryShareRecipient={libraryShareRecipient}
                setLibraryShareRecipient={setLibraryShareRecipient}
                handleSendFolderInvite={handleSendFolderInvite}
                closeShareInvitePanel={closeShareInvitePanel}
                shareInvitePanelStyles={shareInvitePanelStyles}
                styles={styles}
            />

            <CustomFolderPanels
                selectedFolder={selectedFolder}
                isShareLibraryVisible={isShareLibraryVisible}
                canShareSelectedFolder={canShareSelectedFolder}
                libraryShareRecipient={libraryShareRecipient}
                setLibraryShareRecipient={setLibraryShareRecipient}
                handleSendFolderInvite={handleSendFolderInvite}
                closeShareInvitePanel={closeShareInvitePanel}
                shareInvitePanelStyles={shareInvitePanelStyles}
                isGrantAccessVisible={isGrantAccessVisible}
                canGrantEditAccess={canGrantEditAccess}
                styles={styles}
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
            />

            <CountrySubFolders
                isOwnCountryFolder={isOwnCountryFolder}
                countrySubFolders={countrySubFolders}
                styles={styles}
                setIsAddToFolderVisible={setIsAddToFolderVisible}
                setIsLibraryActionsVisible={setIsLibraryActionsVisible}
                setIsShareLibraryVisible={setIsShareLibraryVisible}
                setLibraryShareRecipient={setLibraryShareRecipient}
                setIsGrantAccessVisible={setIsGrantAccessVisible}
                setGrantAccessRecipient={setGrantAccessRecipient}
                setPreviousSelectedFolder={setPreviousSelectedFolder}
                selectedFolder={selectedFolder}
                setSelectedFolder={setSelectedFolder}
            />

            <FolderMemoGrid
                filteredFolderMemories={filteredFolderMemories}
                selectedFolder={selectedFolder}
                activeCategoryFilters={activeCategoryFilters}
                tabBarHeight={tabBarHeight}
                supportsCategoryFilter={supportsCategoryFilter}
                hasActiveCategoryFilters={hasActiveCategoryFilters}
                styles={styles}
                selectedCustomFolder={selectedCustomFolder}
                selectedMemoIds={selectedMemoIds}
                canDeleteMemory={canDeleteMemory}
                isMemoSelectionMode={isMemoSelectionMode}
                toggleMemoSelection={toggleMemoSelection}
                handleClose={handleClose}
                jumpToLocation={jumpToLocation}
            />
        </Animated.View>
    );
}
