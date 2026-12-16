import { useAppTheme } from '@/context/ThemeContext';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface GrantAccessPanelProps {
    isGrantAccessVisible: boolean;
    canGrantEditAccess: boolean;
    styles: LibraryStyles;
    selectedFolder: LibraryFolder;
    grantAccessRecipient: string;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    grantLibraryEditAccess: (recipientInput: string, folderId: string) => Promise<void>;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function GrantAccessPanel({
    isGrantAccessVisible,
    canGrantEditAccess,
    styles,
    selectedFolder,
    grantAccessRecipient,
    setGrantAccessRecipient,
    grantLibraryEditAccess,
    setIsGrantAccessVisible,
}: GrantAccessPanelProps) {
    const { theme } = useAppTheme();
    return (
        isGrantAccessVisible && canGrantEditAccess ? (
            <View style={styles.panelCard}>
                <Text style={styles.panelInlineTitle}>
                    Grant edit access for {selectedFolder.name}
                </Text>
                <TextInput
                    value={grantAccessRecipient}
                    onChangeText={setGrantAccessRecipient}
                    placeholder="Their username"
                    placeholderTextColor={theme.colors.placeholder}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="default"
                    style={styles.folderNameInput}
                    returnKeyType="send"
                />
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                    <TouchableOpacity
                        onPress={async () => {
                            await grantLibraryEditAccess(grantAccessRecipient.trim(), selectedFolder.id);
                            setIsGrantAccessVisible(false);
                            setGrantAccessRecipient('');
                        }}
                        style={styles.sendInviteButton}
                    >
                        <Text style={{ color: 'white', fontWeight: '700' }}>Grant access</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => {
                            setIsGrantAccessVisible(false);
                            setGrantAccessRecipient('');
                        }}
                        style={styles.secondaryButton}
                    >
                        <Text style={styles.secondaryButtonText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        ) : null
    );
}
