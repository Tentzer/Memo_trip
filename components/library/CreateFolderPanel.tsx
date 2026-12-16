import { useAppTheme } from '@/context/ThemeContext';
import React from 'react';
import { Keyboard, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { type LibraryStyles } from '@/components/library/styles';

interface CreateFolderPanelProps {
    styles: LibraryStyles;
    newFolderName: string;
    setNewFolderName: React.Dispatch<React.SetStateAction<string>>;
    handleCreateFolder: () => Promise<void>;
    setIsCreateFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function CreateFolderPanel({
    styles,
    newFolderName,
    setNewFolderName,
    handleCreateFolder,
    setIsCreateFolderVisible,
}: CreateFolderPanelProps) {
    const { theme } = useAppTheme();
    return (
        <View style={styles.infoCard}>
            <View style={styles.createFolderForm}>
                <Text style={styles.panelInlineTitle}>New Custom Folder</Text>
                <Text style={styles.panelInlineText}>
                    Create folders like Food, Museums, or Friends and then add memos to them.
                </Text>
                <TextInput
                    style={styles.folderNameInput}
                    placeholder="Folder name"
                    placeholderTextColor={theme.colors.placeholder}
                    value={newFolderName}
                    onChangeText={setNewFolderName}
                    returnKeyType="done"
                    onSubmitEditing={handleCreateFolder}
                />
                <View style={styles.createFolderActions}>
                    <TouchableOpacity onPress={handleCreateFolder} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Save Folder</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => {
                            Keyboard.dismiss();
                            setIsCreateFolderVisible(false);
                            setNewFolderName('');
                        }}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryButtonText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
