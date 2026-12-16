import { alertRequireSignIn } from '@/lib/requireSignInAlert';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity } from 'react-native';
import { type User } from '@supabase/supabase-js';
import type { LibraryFolder, LibraryVariant } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface HeaderCreateFolderButtonProps {
    targetVariant: LibraryVariant;
    selectedFolder: LibraryFolder | null;
    user: User | null;
    setIsCreateFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    styles: LibraryStyles;
    isCreateFolderVisible: boolean;
}

export default function HeaderCreateFolderButton({
    targetVariant,
    selectedFolder,
    user,
    setIsCreateFolderVisible,
    styles,
    isCreateFolderVisible,
}: HeaderCreateFolderButtonProps) {
    return (
        targetVariant === 'custom' && !selectedFolder ? (
            <TouchableOpacity
                onPress={() => {
                    if (!user?.id) {
                        alertRequireSignIn('Sign in to create custom libraries and organize memos.');
                        return;
                    }
                    setIsCreateFolderVisible((prev) => !prev);
                }}
                style={[styles.createFolderButton, styles.headerCreateFolderButton]}
            >
                <Ionicons
                    name={isCreateFolderVisible ? 'close' : 'add'}
                    size={22}
                    color="white"
                />
            </TouchableOpacity>
        ) : null
    );
}
