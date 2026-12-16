import { type Memory } from '@/context/MemoryContext';
import LibraryShareInvitePanel from '@/components/LibraryShareInvitePanel';
import { type GooglePlaceDetails, type PlacePrediction } from '@/lib/googlePlaces';
import React from 'react';
import { View } from 'react-native';
import type { LibraryFolder, AddMemosTab } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';
import GrantAccessPanel from '@/components/library/folder/GrantAccessPanel';
import AddToFolderPanel from '@/components/library/folder/AddToFolderPanel';

interface CustomFolderPanelsProps {
    selectedFolder: LibraryFolder;
    isShareLibraryVisible: boolean;
    canShareSelectedFolder: boolean;
    libraryShareRecipient: string;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    handleSendFolderInvite: () => Promise<void>;
    closeShareInvitePanel: () => void;
    shareInvitePanelStyles: { panelCard: { marginTop: number; backgroundColor: string; borderRadius: number; padding: number; shadowColor: string; shadowOpacity: number; shadowRadius: number; elevation: number; }; panelInlineTitle: { fontSize: number; fontWeight: "700"; color: string; }; recipientInput: { marginTop: number; height: number; borderWidth: number; borderColor: string; borderRadius: number; paddingHorizontal: number; backgroundColor: string; color: string; }; sendButton: { backgroundColor: string; paddingHorizontal: number; paddingVertical: number; borderRadius: number; }; cancelButton: { backgroundColor: string; paddingHorizontal: number; paddingVertical: number; borderRadius: number; }; cancelButtonText: { color: string; fontWeight: "700"; }; };
    isGrantAccessVisible: boolean;
    canGrantEditAccess: boolean;
    styles: LibraryStyles;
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
}

export default function CustomFolderPanels({
    selectedFolder,
    isShareLibraryVisible,
    canShareSelectedFolder,
    libraryShareRecipient,
    setLibraryShareRecipient,
    handleSendFolderInvite,
    closeShareInvitePanel,
    shareInvitePanelStyles,
    isGrantAccessVisible,
    canGrantEditAccess,
    styles,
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
}: CustomFolderPanelsProps) {
    return (
        selectedFolder.type === 'custom' ? (
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                {isShareLibraryVisible && canShareSelectedFolder ? (
                    <LibraryShareInvitePanel
                        title={`Share ${selectedFolder.name}`}
                        recipient={libraryShareRecipient}
                        onChangeRecipient={setLibraryShareRecipient}
                        onSend={() => { void handleSendFolderInvite(); }}
                        onCancel={closeShareInvitePanel}
                        styles={shareInvitePanelStyles}
                    />
                ) : null}

                <GrantAccessPanel
                    isGrantAccessVisible={isGrantAccessVisible}
                    canGrantEditAccess={canGrantEditAccess}
                    styles={styles}
                    selectedFolder={selectedFolder}
                    grantAccessRecipient={grantAccessRecipient}
                    setGrantAccessRecipient={setGrantAccessRecipient}
                    grantLibraryEditAccess={grantLibraryEditAccess}
                    setIsGrantAccessVisible={setIsGrantAccessVisible}
                />

                <AddToFolderPanel
                    isAddToFolderVisible={isAddToFolderVisible}
                    styles={styles}
                    selectedFolder={selectedFolder}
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
            </View>
        ) : null
    );
}
