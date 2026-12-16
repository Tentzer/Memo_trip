import LibraryShareInvitePanel from '@/components/LibraryShareInvitePanel';
import React from 'react';
import { Text, View } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface OwnCountryShareSectionProps {
    isOwnCountryFolder: boolean;
    isShareLibraryVisible: boolean;
    selectedFolder: LibraryFolder;
    libraryShareRecipient: string;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    handleSendFolderInvite: () => Promise<void>;
    closeShareInvitePanel: () => void;
    shareInvitePanelStyles: { panelCard: { marginTop: number; backgroundColor: string; borderRadius: number; padding: number; shadowColor: string; shadowOpacity: number; shadowRadius: number; elevation: number; }; panelInlineTitle: { fontSize: number; fontWeight: "700"; color: string; }; recipientInput: { marginTop: number; height: number; borderWidth: number; borderColor: string; borderRadius: number; paddingHorizontal: number; backgroundColor: string; color: string; }; sendButton: { backgroundColor: string; paddingHorizontal: number; paddingVertical: number; borderRadius: number; }; cancelButton: { backgroundColor: string; paddingHorizontal: number; paddingVertical: number; borderRadius: number; }; cancelButtonText: { color: string; fontWeight: "700"; }; };
    styles: LibraryStyles;
}

export default function OwnCountryShareSection({
    isOwnCountryFolder,
    isShareLibraryVisible,
    selectedFolder,
    libraryShareRecipient,
    setLibraryShareRecipient,
    handleSendFolderInvite,
    closeShareInvitePanel,
    shareInvitePanelStyles,
    styles,
}: OwnCountryShareSectionProps) {
    return (
        isOwnCountryFolder && isShareLibraryVisible ? (
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
                <LibraryShareInvitePanel
                    title={`Share ${selectedFolder.name}`}
                    recipient={libraryShareRecipient}
                    onChangeRecipient={setLibraryShareRecipient}
                    onSend={() => { void handleSendFolderInvite(); }}
                    onCancel={closeShareInvitePanel}
                    styles={shareInvitePanelStyles}
                />
                <Text style={styles.libraryPlaceSearchHint}>
                    They see every memo in this folder with its place type, notes and imported
                    post link. Memos you save here later are shared automatically.
                </Text>
            </View>
        ) : null
    );
}
