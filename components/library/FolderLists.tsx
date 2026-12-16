import { useAppTheme } from '@/context/ThemeContext';
import CountryFolderBackground from '@/components/CountryFolderBackground';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import type { LibraryFolder, LibraryVariant } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';
import CreateFolderPanel from '@/components/library/CreateFolderPanel';

interface FolderListsProps {
    tabBarHeight: number;
    styles: LibraryStyles;
    openFolder: (item: LibraryFolder) => void;
    isCreateFolderVisible: boolean;
    newFolderName: string;
    setNewFolderName: React.Dispatch<React.SetStateAction<string>>;
    handleCreateFolder: () => Promise<void>;
    setIsCreateFolderVisible: React.Dispatch<React.SetStateAction<boolean>>;
    activeVariant: LibraryVariant;
    countriesPageStyle: { opacity: number; };
    countryFolders: LibraryFolder[];
    privatePageStyle: { opacity: number; };
    customLibraryFolders: LibraryFolder[];
}

export default function FolderLists({
    tabBarHeight,
    styles,
    openFolder,
    isCreateFolderVisible,
    newFolderName,
    setNewFolderName,
    handleCreateFolder,
    setIsCreateFolderVisible,
    activeVariant,
    countriesPageStyle,
    countryFolders,
    privatePageStyle,
    customLibraryFolders,
}: FolderListsProps) {
    const { theme } = useAppTheme();
    const FOLDER_ROW_HEIGHT = 182;
    const getFolderItemLayout = useCallback((_: ArrayLike<LibraryFolder> | null | undefined, index: number) => ({
        length: FOLDER_ROW_HEIGHT,
        offset: FOLDER_ROW_HEIGHT * Math.floor(index / 2),
        index,
    }), []);
    const folderListContentStyle = useMemo(
        () => ({ padding: 14, paddingBottom: tabBarHeight + 16 }),
        [tabBarHeight],
    );
    const countryCardStyles = useMemo(() => ({
        countryFolderBackground: styles.countryFolderBackground,
        countryFolderOverlay: styles.countryFolderOverlay,
        countryFolderContent: styles.countryFolderContent,
        countryFolderTitle: styles.countryFolderTitle,
        countryFolderCount: styles.countryFolderCount,
    }), [styles]);
    const renderFolderCard = useCallback(({ item }: { item: LibraryFolder }) => (
        <TouchableOpacity onPress={() => openFolder(item)} style={styles.folderCard}>
            {item.type === 'country' || item.type === 'shared-country' ? (
                <CountryFolderBackground
                    countryName={item.name}
                    memoCount={item.memoCount}
                    footerLabel={item.type === 'shared-country' ? 'Shared with you' : undefined}
                    styles={countryCardStyles}
                />
            ) : item.coverImageUrl ? (
                <View style={styles.customFolderBackground}>
                    <ExpoImage
                        source={{ uri: item.coverImageUrl }}
                        style={StyleSheet.absoluteFillObject}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                        allowDownscaling
                    />
                    <View style={styles.customFolderOverlay} />
                    <View style={styles.customFolderCoverContent}>
                        <Text style={styles.customFolderCoverTitle} numberOfLines={2}>{item.name}</Text>
                        <Text style={styles.customFolderCoverCount}>
                            {item.memoCount} memo{item.memoCount === 1 ? '' : 's'}
                        </Text>
                        <View style={styles.sharedLibraryCoverLabelRow}>
                            {item.isShared ? <View style={styles.sharedLibraryCoverDot} /> : null}
                            <Text style={styles.customFolderCoverLabel}>
                                {item.isShared ? 'Shared library' : 'Custom folder'}
                            </Text>
                        </View>
                    </View>
                </View>
            ) : (
                <View style={styles.customFolderContent}>
                    <View style={styles.customFolderIcon}>
                        <Ionicons name="folder-open" size={24} color={theme.colors.accentText} />
                    </View>
                    <Text style={styles.customFolderTitle} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.customFolderCount}>
                        {item.memoCount} memo{item.memoCount === 1 ? '' : 's'}
                    </Text>
                    <View style={styles.sharedLibraryLabelRow}>
                        {item.isShared ? <View style={styles.sharedLibraryDot} /> : null}
                        <Text style={styles.customFolderLabel}>
                            {item.isShared ? 'Shared library' : 'Custom folder'}
                        </Text>
                    </View>
                </View>
            )}
        </TouchableOpacity>
    ), [countryCardStyles, openFolder, styles, theme.colors.accentText]);
    const countriesEmpty = useMemo(() => (
        <View style={styles.emptyCard}>
            <Ionicons name="images-outline" size={36} color={theme.colors.textMuted} />
            <Text style={styles.emptyInlineTitle}>No country folders yet</Text>
            <Text style={styles.emptyInlineText}>
                Save memos from different countries and they will appear here automatically.
            </Text>
        </View>
    ), [styles, theme.colors.textMuted]);
    const privateEmpty = useMemo(() => (
        <View style={styles.emptyCard}>
            <Ionicons name="folder-open-outline" size={36} color={theme.colors.textMuted} />
            <Text style={styles.emptyInlineTitle}>No custom libraries yet</Text>
            <Text style={styles.emptyInlineText}>Tap Create Folder above to add your first library.</Text>
        </View>
    ), [styles, theme.colors.textMuted]);
    const privateListHeader = isCreateFolderVisible ? (
        <CreateFolderPanel
            styles={styles}
            newFolderName={newFolderName}
            setNewFolderName={setNewFolderName}
            handleCreateFolder={handleCreateFolder}
            setIsCreateFolderVisible={setIsCreateFolderVisible}
        />
    ) : null;
    return (
        <View style={styles.libraryListContainer}>
            <Reanimated.View
                pointerEvents={activeVariant === 'countries' ? 'auto' : 'none'}
                style={[styles.libraryPage, countriesPageStyle]}
            >
            <FlatList
                data={countryFolders}
                numColumns={2}
                key="country-folder-grid"
                keyExtractor={(item) => item.id}
                initialNumToRender={6}
                maxToRenderPerBatch={8}
                windowSize={5}
                removeClippedSubviews={false}
                getItemLayout={getFolderItemLayout}
                contentContainerStyle={folderListContentStyle}
                ListEmptyComponent={countriesEmpty}
                renderItem={renderFolderCard}
            />
            </Reanimated.View>
            <Reanimated.View
                pointerEvents={activeVariant === 'custom' ? 'auto' : 'none'}
                style={[styles.libraryPage, privatePageStyle]}
            >
            <FlatList
                data={customLibraryFolders}
                numColumns={2}
                key="private-folder-grid"
                keyExtractor={(item) => item.id}
                initialNumToRender={6}
                maxToRenderPerBatch={8}
                windowSize={5}
                removeClippedSubviews={false}
                getItemLayout={getFolderItemLayout}
                contentContainerStyle={folderListContentStyle}
                ListHeaderComponent={privateListHeader}
                ListEmptyComponent={privateEmpty}
                renderItem={renderFolderCard}
            />
            </Reanimated.View>
        </View>
    );
}
