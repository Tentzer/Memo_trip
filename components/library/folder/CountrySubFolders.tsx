import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import React, { startTransition } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface CountrySubFoldersProps {
    isOwnCountryFolder: boolean;
    countrySubFolders: LibraryFolder[];
    styles: LibraryStyles;
    setIsAddToFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsLibraryActionsVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setIsShareLibraryVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setLibraryShareRecipient: React.Dispatch<React.SetStateAction<string>>;
    setIsGrantAccessVisible: React.Dispatch<React.SetStateAction<boolean>>;
    setGrantAccessRecipient: React.Dispatch<React.SetStateAction<string>>;
    setPreviousSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
    selectedFolder: LibraryFolder;
    setSelectedFolder: React.Dispatch<React.SetStateAction<LibraryFolder | null>>;
}

export default function CountrySubFolders({
    isOwnCountryFolder,
    countrySubFolders,
    styles,
    setIsAddToFolderVisible,
    setIsLibraryActionsVisible,
    setIsShareLibraryVisible,
    setLibraryShareRecipient,
    setIsGrantAccessVisible,
    setGrantAccessRecipient,
    setPreviousSelectedFolder,
    selectedFolder,
    setSelectedFolder,
}: CountrySubFoldersProps) {
    return (
        isOwnCountryFolder && countrySubFolders.length > 0 ? (
            <View style={styles.countrySubFoldersSection}>
                <Text style={styles.countrySubFoldersTitle}>
                    Related libraries
                </Text>
                <FlatList
                    data={countrySubFolders}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => `country-subfolder-${item.id}`}
                    contentContainerStyle={styles.countrySubFoldersList}
                    ItemSeparatorComponent={() => <View style={styles.countrySubFolderSeparator} />}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            onPress={() => {
                                setIsAddToFolderVisible(false);
                                setIsLibraryActionsVisible(false);
                                setIsShareLibraryVisible(false);
                                setLibraryShareRecipient('');
                                setIsGrantAccessVisible(false);
                                setGrantAccessRecipient('');
                                startTransition(() => {
                                    setPreviousSelectedFolder(selectedFolder);
                                    setSelectedFolder(item);
                                });
                            }}
                            style={styles.countrySubFolderCard}
                        >
                            {item.coverImageUrl ? (
                                <ExpoImage
                                    source={{ uri: item.coverImageUrl }}
                                    style={styles.countrySubFolderCover}
                                    contentFit="cover"
                                    cachePolicy="memory-disk"
                                />
                            ) : (
                                <View style={styles.countrySubFolderFallback}>
                                    <Ionicons name="folder-open" size={26} color="white" />
                                </View>
                            )}
                            <View style={styles.countrySubFolderOverlay} />
                            <View style={styles.countrySubFolderTitleContainer}>
                                <Text style={styles.countrySubFolderName} numberOfLines={2}>
                                    {item.name}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            </View>
        ) : null
    );
}
