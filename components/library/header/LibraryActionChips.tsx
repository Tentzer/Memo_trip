import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface LibraryActionChipsProps {
    selectedFolder: LibraryFolder;
    isLibraryActionsVisible: boolean;
    isMemoSelectionMode: boolean;
    styles: LibraryStyles;
    libraryActionsBarWidth: number;
    canChangeCover: boolean;
    handleUpdateSelectedLibraryCover: () => Promise<void>;
    canShareSelectedFolder: boolean;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsAddToFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsShareLibraryVisible: React.Dispatch<React.SetStateAction<boolean>>;
    isShareLibraryVisible: boolean;
    canGrantEditAccess: boolean;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    isGrantAccessVisible: boolean;
    handleRemoveSelectedLibrary: () => void;
}

export default function LibraryActionChips({
    selectedFolder,
    isLibraryActionsVisible,
    isMemoSelectionMode,
    styles,
    libraryActionsBarWidth,
    canChangeCover,
    handleUpdateSelectedLibraryCover,
    canShareSelectedFolder,
    setIsGrantAccessVisible,
    setGrantAccessRecipient,
    setIsAddToFolderVisible,
    setIsShareLibraryVisible,
    isShareLibraryVisible,
    canGrantEditAccess,
    setLibraryShareRecipient,
    isGrantAccessVisible,
    handleRemoveSelectedLibrary,
}: LibraryActionChipsProps) {
    return (
        selectedFolder.type !== 'country' && isLibraryActionsVisible && !isMemoSelectionMode ? (
            <View style={[styles.actionsRow, { maxWidth: libraryActionsBarWidth }]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    style={{ flexGrow: 0, maxWidth: libraryActionsBarWidth }}
                    contentContainerStyle={styles.actionsRowScrollContent}
                >
                {canChangeCover ? (
                    <TouchableOpacity
                        onPress={() => { void handleUpdateSelectedLibraryCover(); }}
                        style={[styles.actionChip, { backgroundColor: '#7c3aed' }]}
                    >
                        <Ionicons name="image-outline" size={15} color="white" />
                        <Text style={styles.actionChipText}>Cover</Text>
                    </TouchableOpacity>
                ) : null}
                {canShareSelectedFolder ? (
                    <TouchableOpacity
                        onPress={() => {
                            setIsGrantAccessVisible(false);
                            setGrantAccessRecipient('');
                            setIsAddToFolderVisible(false);
                            setIsShareLibraryVisible(prev => !prev);
                        }}
                        style={[styles.actionChip, { backgroundColor: isShareLibraryVisible ? '#1e40af' : '#1d4ed8' }]}
                    >
                        <Ionicons name="share-social-outline" size={15} color="white" />
                        <Text style={styles.actionChipText}>Share</Text>
                    </TouchableOpacity>
                ) : null}
                {canGrantEditAccess ? (
                    <TouchableOpacity
                        onPress={() => {
                            setIsShareLibraryVisible(false);
                            setLibraryShareRecipient('');
                            setIsAddToFolderVisible(false);
                            setIsGrantAccessVisible(prev => !prev);
                        }}
                        style={[styles.actionChip, { backgroundColor: isGrantAccessVisible ? '#b45309' : '#d97706' }]}
                    >
                        <Ionicons name="person-add-outline" size={15} color="white" />
                        <Text style={styles.actionChipText}>Grant</Text>
                    </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                    onPress={handleRemoveSelectedLibrary}
                    style={[styles.actionChip, { backgroundColor: '#dc2626' }]}
                >
                    <Ionicons name="trash-outline" size={15} color="white" />
                    <Text style={styles.actionChipText}>
                        {selectedFolder.role === 'owner' ? 'Delete' : 'Remove'}
                    </Text>
                </TouchableOpacity>
                </ScrollView>
            </View>
        ) : null
    );
}
