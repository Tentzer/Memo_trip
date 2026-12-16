import { type Memory } from '@/context/MemoryContext';
import { type GooglePlaceDetails, type PlacePrediction } from '@/lib/googlePlaces';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { LibraryFolder, AddMemosTab } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';
import SavedMemosPicker from '@/components/library/folder/SavedMemosPicker';
import PlaceSearchPanel from '@/components/library/folder/PlaceSearchPanel';

interface AddToFolderPanelProps {
    isAddToFolderVisible: boolean;
    styles: LibraryStyles;
    selectedFolder: LibraryFolder;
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

export default function AddToFolderPanel({
    isAddToFolderVisible,
    styles,
    selectedFolder,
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
}: AddToFolderPanelProps) {
    return (
        isAddToFolderVisible ? (
            <View style={styles.panelCard}>
                <Text style={styles.panelInlineTitle}>
                    Add photos to {selectedFolder.name}
                </Text>
                <Text style={styles.panelInlineText}>
                    Add saved memos or search Google Maps for a new place.
                </Text>
                <View style={styles.addMemosTabs}>
                    <TouchableOpacity
                        onPress={() => setAddMemosTab('saved')}
                        style={[
                            styles.addMemosTab,
                            addMemosTab === 'saved' ? styles.addMemosTabActive : null,
                        ]}
                    >
                        <Text style={[
                            styles.addMemosTabText,
                            addMemosTab === 'saved' ? styles.addMemosTabTextActive : null,
                        ]}>
                            Saved Memos
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setAddMemosTab('search')}
                        style={[
                            styles.addMemosTab,
                            addMemosTab === 'search' ? styles.addMemosTabActive : null,
                        ]}
                    >
                        <Text style={[
                            styles.addMemosTabText,
                            addMemosTab === 'search' ? styles.addMemosTabTextActive : null,
                        ]}>
                            Search Place
                        </Text>
                    </TouchableOpacity>
                </View>

                {addMemosTab === 'saved' ? (
                    <SavedMemosPicker
                        libraryManageMemories={libraryManageMemories}
                        styles={styles}
                        selectedFolder={selectedFolder}
                        toggleMemoryInCustomFolder={toggleMemoryInCustomFolder}
                    />
                ) : (
                    <PlaceSearchPanel
                        styles={styles}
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
                )}
            </View>
        ) : null
    );
}
