import { useAuth } from '@/context/AuthContext';
import { useLibrariesOverlay } from '@/context/LibrariesOverlayContext';
import { type Memory } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import CountryFolderBackground from '@/components/CountryFolderBackground';
import LibraryShareInvitePanel from '@/components/LibraryShareInvitePanel';
import { PlaceCategoryIcon } from '@/components/PlaceCategoryIcon';
import { pinImageUri } from '@/lib/mapMemoryPins';
import { placeCategoryLabel } from '@/lib/placeCategory';
import { alertRequireSignIn } from '@/lib/requireSignInAlert';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Image as ExpoImage } from 'expo-image';
import { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Animated, FlatList, Keyboard, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Reanimated from 'react-native-reanimated';
import { PLACEHOLDER_URL } from '@/components/library/constants';
import type { LibraryFolder, AddMemosTab, LibraryModalProps } from '@/components/library/types';
import { createStyles } from '@/components/library/styles';
import LibrarySheetSkeleton from '@/components/library/LibrarySheetSkeleton';
import { useCategoryFilters } from '@/components/library/hooks/useCategoryFilters';
import { useMemoSelection } from '@/components/library/hooks/useMemoSelection';
import { useLibraryData } from '@/components/library/hooks/useLibraryData';
import { useLibraryPlaceSearch } from '@/components/library/hooks/useLibraryPlaceSearch';
import { useLibraryVariant } from '@/components/library/hooks/useLibraryVariant';
import { useFolderViewAnimation } from '@/components/library/hooks/useFolderViewAnimation';
import { useLibrarySheet } from '@/components/library/hooks/useLibrarySheet';

export default function LibraryModal({
    visible: visibleProp,
    onClose,
    enableSwipeToClose: swipeProp = false,
    memories,
    sharedLibraryMemories,
    customFolders,
    createCustomFolder,
    removeLibrary,
    shareCustomFolder,
    shareCountryFolder,
    grantLibraryEditAccess,
    addPlaceMemory,
    toggleMemoryInCustomFolder,
    addMemoriesToCustomFolder,
    updateCustomFolderCover,
    jumpToLocation,
    onShowFolderOnMap,
    deleteMemory,
    variant = 'custom',
}: LibraryModalProps) {
    const { user } = useAuth();
    const { theme } = useAppTheme();
    const {
        visible: overlayVisible,
        close: closeOverlay,
        sheetTranslateY: dismissDragY,
        sheetTravel,
    } = useLibrariesOverlay();
    const visible = visibleProp || overlayVisible;
    const enableSwipeToClose = Boolean(swipeProp) || (overlayVisible && !visibleProp);
    const tabBarHeight = useBottomTabBarHeight();
    const styles = useMemo(() => createStyles(theme.colors), [theme.colors]);
    const [selectedFolder, setSelectedFolder] = useState<LibraryFolder | null>(null);
    const [previousSelectedFolder, setPreviousSelectedFolder] = useState<LibraryFolder | null>(null);
    const [isCreateFolderVisible, setIsCreateFolderVisible] = useState(false);
    const [isAddToFolderVisible, setIsAddToFolderVisible] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [isShareLibraryVisible, setIsShareLibraryVisible] = useState(false);
    const [libraryShareRecipient, setLibraryShareRecipient] = useState('');
    const [isGrantAccessVisible, setIsGrantAccessVisible] = useState(false);
    const [grantAccessRecipient, setGrantAccessRecipient] = useState('');
    const [isLibraryActionsVisible, setIsLibraryActionsVisible] = useState(false);
    const [addMemosTab, setAddMemosTab] = useState<AddMemosTab>('saved');
    const {
        activeVariant,
        targetVariant,
        librarySegmentIndicatorStyle,
        countriesPageStyle,
        privatePageStyle,
        handleVariantChange,
    } = useLibraryVariant({
        variant,
        visible,
    });
    const {
        libraryPlaceSearchQuery,
        libraryPlaceSearchResults,
        selectedLibraryPlace,
        isSearchingLibraryPlaces,
        isAddingLibraryPlace,
        clearLibraryPlaceSearch,
        fetchLibraryPlaces,
        handleSelectLibraryPlace,
        handleAddSelectedPlaceToLibrary,
    } = useLibraryPlaceSearch({
        selectedFolder,
        addPlaceMemory,
        setAddMemosTab,
    });
    const {
        isMemoSelectionMode,
        setIsMemoSelectionMode,
        selectedMemoIds,
        setSelectedMemoIds,
        isBulkLibraryPickerVisible,
        setIsBulkLibraryPickerVisible,
        clearMemoSelectionMode,
        selectedMemoCount,
        toggleMemoSelection,
        handleBulkDeleteSelectedMemos,
        handleBulkAddToLibrary,
    } = useMemoSelection({
        deleteMemory,
        customFolders,
        addMemoriesToCustomFolder,
    });
    const {
        isCategoryFilterVisible,
        setIsCategoryFilterVisible,
        activeCategoryFilters,
        clearCategoryFilters,
        resetCategoryFilters,
        toggleCategoryFilter,
    } = useCategoryFilters();
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const {
        sheetMounted,
        usesSheet,
        gridReady,
        handleClose,
        dismissPanGesture,
        dismissAnimatedStyle,
        backdropAnimatedStyle,
    } = useLibrarySheet({
        windowHeight,
        enableSwipeToClose,
        visible,
        sheetTravel,
        dismissDragY,
        setSelectedFolder,
        setPreviousSelectedFolder,
        clearMemoSelectionMode,
        onClose,
        closeOverlay,
    });
    const libraryActionsBarWidth = Math.max(200, windowWidth - 88);
    const {
        folderViewAnimatedStyle,
    } = useFolderViewAnimation({
        selectedFolder,
    });

    const canDeleteMemory = useCallback((memory: Memory) => !memory.deletedAt && !memory.isShared, []);

    useEffect(() => {
        clearCategoryFilters();
        clearMemoSelectionMode();
    }, [clearCategoryFilters, clearMemoSelectionMode, selectedFolder?.id]);

    const {
        countryFolders,
        customLibraryFolders,
        isOwnCountryFolder,
        supportsCategoryFilter,
        selectedFolderMemories,
        deletableFolderMemories,
        categoriesInFolder,
        categoryCountsInFolder,
        filteredFolderMemories,
        curatableCustomFolders,
        hasActiveCategoryFilters,
        countrySubFolders,
        libraryManageMemories,
        selectedCustomFolder,
        canChangeCover,
        canAddMemosToFolder,
        canShareSelectedFolder,
        canGrantEditAccess,
    } = useLibraryData({
        memories,
        sharedLibraryMemories,
        customFolders,
        selectedFolder,
        canDeleteMemory,
        activeCategoryFilters,
    });

    const handleCreateFolder = async () => {
        if (!user?.id) {
            alertRequireSignIn('Sign in to create custom libraries and organize memos.');
            return;
        }
        const result = await createCustomFolder(newFolderName);

        if (!result.success) {
            Alert.alert('Folder not created', result.message || 'Please try again.');
            return;
        }

        setNewFolderName('');
        setIsCreateFolderVisible(false);
    };

    const enterMemoSelectionMode = useCallback(() => {
        setIsAddToFolderVisible(false);
        setIsLibraryActionsVisible(false);
        setIsShareLibraryVisible(false);
        setLibraryShareRecipient('');
        setIsGrantAccessVisible(false);
        setGrantAccessRecipient('');
        clearLibraryPlaceSearch();
        setIsCategoryFilterVisible(false);
        setIsBulkLibraryPickerVisible(false);
        setIsMemoSelectionMode(true);
        setSelectedMemoIds(new Set());
    }, [clearLibraryPlaceSearch]);

    const handleRemoveSelectedLibrary = () => {
        if (!selectedFolder || selectedFolder.type === 'country') return;

        const isSharedCountry = selectedFolder.type === 'shared-country';
        const actionLabel = selectedFolder.role === 'owner' ? 'Delete' : 'Remove';
        const message = isSharedCountry
            ? 'This will remove the shared country folder from your account only.'
            : selectedFolder.role === 'owner'
                ? 'This will remove the library from your account. If other users still have access, the library will stay available for them.'
                : 'This will remove the shared library from your account only.';

        Alert.alert(
            `${actionLabel} ${isSharedCountry ? 'Folder' : 'Library'}`,
            message,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: actionLabel,
                    style: 'destructive',
                    onPress: async () => {
                        const result = await removeLibrary(selectedFolder.id);

                        if (!result.success) {
                            Alert.alert('Library not removed', result.message || 'Please try again.');
                            return;
                        }

                        setIsAddToFolderVisible(false);
                        setIsLibraryActionsVisible(false);
                        setIsShareLibraryVisible(false);
                        setLibraryShareRecipient('');
                        setIsGrantAccessVisible(false);
                        setGrantAccessRecipient('');
                        setSelectedFolder(null);
                    },
                },
            ]
        );
    };

    const handleUpdateSelectedLibraryCover = async () => {
        if (!selectedFolder || selectedFolder.type !== 'custom') return;

        const result = await updateCustomFolderCover(selectedFolder.id);
        if (!result.success && result.message) {
            Alert.alert('Cover not updated', result.message);
        }
    };

    const closeShareInvitePanel = useCallback(() => {
        setIsShareLibraryVisible(false);
        setLibraryShareRecipient('');
    }, []);

    const handleSendFolderInvite = useCallback(async () => {
        if (!selectedFolder) return;

        const recipient = libraryShareRecipient.trim();
        closeShareInvitePanel();

        if (selectedFolder.type === 'country') {
            await shareCountryFolder(recipient, selectedFolder.name);
            return;
        }
        await shareCustomFolder(recipient, selectedFolder.id);
    }, [closeShareInvitePanel, libraryShareRecipient, selectedFolder, shareCountryFolder, shareCustomFolder]);

    const shareInvitePanelStyles = useMemo(() => ({
        panelCard: styles.panelCard,
        panelInlineTitle: styles.panelInlineTitle,
        recipientInput: styles.folderNameInput,
        sendButton: styles.sendInviteButton,
        cancelButton: styles.secondaryButton,
        cancelButtonText: styles.secondaryButtonText,
    }), [styles]);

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
    const openFolder = useCallback((item: LibraryFolder) => {
        setIsAddToFolderVisible(false);
        setIsLibraryActionsVisible(false);
        setIsShareLibraryVisible(false);
        setLibraryShareRecipient('');
        setIsGrantAccessVisible(false);
        setGrantAccessRecipient('');
        clearMemoSelectionMode();
        startTransition(() => {
            setSelectedFolder(item);
        });
    }, [clearMemoSelectionMode]);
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
    ) : null;

    const libraryContent = (
            <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.backgroundSoft }}>
                {/* Header */}
                <GestureDetector gesture={dismissPanGesture}>
                    <View style={[
                        styles.headerContainer,
                        isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter
                            ? styles.headerContainerDropdownOpen
                            : null,
                        isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder
                            ? styles.headerContainerDropdownOpen
                            : null,
                    ]}>
                        {enableSwipeToClose ? (
                            <View style={styles.swipeHandleRow}>
                                <View style={[styles.swipeHandle, { backgroundColor: theme.colors.handle }]} />
                            </View>
                        ) : null}
                        <View style={styles.headerInner}>
                        {selectedFolder ? (
                            <TouchableOpacity
                                onPress={() => {
                                    setIsAddToFolderVisible(false);
                                    setIsLibraryActionsVisible(false);
                                    setIsShareLibraryVisible(false);
                                    setLibraryShareRecipient('');
                                    setIsGrantAccessVisible(false);
                                    setGrantAccessRecipient('');
                                    clearMemoSelectionMode();
                                    clearCategoryFilters();
                                    startTransition(() => {
                                        if (previousSelectedFolder) {
                                            setSelectedFolder(previousSelectedFolder);
                                            setPreviousSelectedFolder(null);
                                        } else {
                                            setSelectedFolder(null);
                                        }
                                    });
                                }}
                                style={styles.backButton}
                            >
                                <Ionicons name="chevron-back" size={22} color={theme.colors.accent} />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={handleClose} style={styles.backButton}>
                                <Ionicons name="chevron-back" size={22} color={theme.colors.accent} />
                            </TouchableOpacity>
                        )}

                        {selectedFolder ? (
                            <View style={[
                                styles.actionsContainer,
                                isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter
                                    ? styles.actionsContainerDropdownOpen
                                    : null,
                                isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder
                                    ? styles.actionsContainerDropdownOpen
                                    : null,
                            ]}>
                                {isMemoSelectionMode && isOwnCountryFolder ? (
                                    <View style={styles.headerIconRow}>
                                        <TouchableOpacity
                                            onPress={clearMemoSelectionMode}
                                            style={styles.iconButton}
                                            hitSlop={8}
                                        >
                                            <Ionicons name="close" size={22} color={theme.colors.text} />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={handleBulkDeleteSelectedMemos}
                                            disabled={selectedMemoCount === 0}
                                            style={[
                                                styles.folderActionButton,
                                                {
                                                    backgroundColor: selectedMemoCount > 0 ? '#dc2626' : '#94a3b8',
                                                },
                                            ]}
                                            hitSlop={8}
                                        >
                                            <Ionicons name="trash-outline" size={20} color="white" />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            onPress={() => {
                                                if (curatableCustomFolders.length === 0) {
                                                    Alert.alert(
                                                        'No libraries yet',
                                                        'Create a private library first, then you can add memos to it.',
                                                    );
                                                    return;
                                                }
                                                setIsBulkLibraryPickerVisible(previous => !previous);
                                            }}
                                            disabled={selectedMemoCount === 0}
                                            style={[
                                                styles.folderActionButton,
                                                {
                                                    backgroundColor:
                                                        isBulkLibraryPickerVisible || selectedMemoCount > 0
                                                            ? '#0284c7'
                                                            : '#94a3b8',
                                                },
                                            ]}
                                            hitSlop={8}
                                        >
                                            <Ionicons name="folder-outline" size={20} color="white" />
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                <View style={styles.headerIconRow}>
                                    {supportsCategoryFilter && categoriesInFolder.length > 0 ? (
                                        <TouchableOpacity
                                            onPress={() => {
                                                setIsCategoryFilterVisible((previous) => {
                                                    const next = !previous;
                                                    if (next) {
                                                        setIsAddToFolderVisible(false);
                                                        setIsShareLibraryVisible(false);
                                                        setLibraryShareRecipient('');
                                                        setIsGrantAccessVisible(false);
                                                        setGrantAccessRecipient('');
                                                        setIsLibraryActionsVisible(false);
                                                    }
                                                    return next;
                                                });
                                            }}
                                            style={[
                                                styles.folderActionButton,
                                                {
                                                    backgroundColor:
                                                        isCategoryFilterVisible || hasActiveCategoryFilters
                                                            ? '#0284c7'
                                                            : '#2563eb',
                                                },
                                            ]}
                                        >
                                            <Ionicons name="filter-outline" size={20} color="white" />
                                        </TouchableOpacity>
                                    ) : null}
                                    {isOwnCountryFolder && deletableFolderMemories.length > 0 ? (
                                        <TouchableOpacity
                                            onPress={enterMemoSelectionMode}
                                            style={styles.folderActionButton}
                                        >
                                            <Ionicons name="create-outline" size={20} color="white" />
                                        </TouchableOpacity>
                                    ) : null}
                                    {canAddMemosToFolder ? (
                                        <TouchableOpacity
                                            onPress={() => {
                                                setIsShareLibraryVisible(false);
                                                setLibraryShareRecipient('');
                                                setIsGrantAccessVisible(false);
                                                setGrantAccessRecipient('');
                                                setIsAddToFolderVisible(prev => {
                                                    const next = !prev;
                                                    if (!next) {
                                                        setAddMemosTab('saved');
                                                        clearLibraryPlaceSearch();
                                                    }
                                                    return next;
                                                });
                                            }}
                                            style={[
                                                styles.folderActionButton,
                                                { backgroundColor: isAddToFolderVisible ? '#0284c7' : '#0ea5e9' },
                                            ]}
                                        >
                                            <Ionicons name={isAddToFolderVisible ? 'close' : 'add'} size={20} color="white" />
                                        </TouchableOpacity>
                                    ) : null}
                                    {isOwnCountryFolder ? (
                                        <TouchableOpacity
                                            onPress={() => {
                                                setIsCategoryFilterVisible(false);
                                                setIsShareLibraryVisible(prev => !prev);
                                            }}
                                            style={[
                                                styles.folderActionButton,
                                                { backgroundColor: isShareLibraryVisible ? '#1e40af' : '#1d4ed8' },
                                            ]}
                                        >
                                            <Ionicons name="share-social-outline" size={20} color="white" />
                                        </TouchableOpacity>
                                    ) : null}
                                    <TouchableOpacity
                                        onPress={() => {
                                            if (selectedFolderMemories.length === 0) {
                                                Alert.alert('No memos yet', 'This folder has no memos to show on the map.');
                                                return;
                                            }
                                            onShowFolderOnMap(
                                                selectedFolder.id,
                                                selectedFolder.type === 'country' ? 'country' : 'custom',
                                                selectedFolder.name,
                                            );
                                        }}
                                        style={styles.folderActionButton}
                                    >
                                        <Ionicons name="map-outline" size={20} color="white" />
                                    </TouchableOpacity>
                                    {selectedFolder.type !== 'country' ? (
                                        <TouchableOpacity
                                            onPress={() => {
                                                setIsLibraryActionsVisible(previous => {
                                                    const next = !previous;
                                                    if (!next) {
                                                        setIsAddToFolderVisible(false);
                                                        setIsShareLibraryVisible(false);
                                                        setLibraryShareRecipient('');
                                                        setIsGrantAccessVisible(false);
                                                        setGrantAccessRecipient('');
                                                    }
                                                    return next;
                                                });
                                            }}
                                            style={styles.iconButton}
                                        >
                                            <Ionicons name="settings-outline" size={20} color={theme.colors.textSecondary} />
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                                )}
                                {selectedFolder.type !== 'country' && isLibraryActionsVisible && !isMemoSelectionMode ? (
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
                                ) : null}
                                {isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder ? (
                                    <View style={styles.categoryFilterDropdown}>
                                        {curatableCustomFolders.length === 0 ? (
                                            <View style={[styles.categoryFilterDropdownItem, styles.categoryFilterDropdownItemLast]}>
                                                <Text style={styles.categoryFilterDropdownLabel}>
                                                    No libraries available
                                                </Text>
                                            </View>
                                        ) : (
                                            curatableCustomFolders.map((folder, index) => {
                                                const isLast = index === curatableCustomFolders.length - 1;
                                                return (
                                                    <TouchableOpacity
                                                        key={folder.id}
                                                        onPress={() => void handleBulkAddToLibrary(folder.id)}
                                                        style={[
                                                            styles.categoryFilterDropdownItem,
                                                            isLast ? styles.categoryFilterDropdownItemLast : null,
                                                        ]}
                                                    >
                                                        <Ionicons
                                                            name={folder.isShared ? 'people-outline' : 'folder-outline'}
                                                            size={16}
                                                            color={theme.colors.textSecondary}
                                                        />
                                                        <Text
                                                            style={styles.categoryFilterDropdownLabel}
                                                            numberOfLines={1}
                                                        >
                                                            {folder.name}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            })
                                        )}
                                    </View>
                                ) : null}
                                {isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter ? (
                                    <View style={styles.categoryFilterDropdown}>
                                        <TouchableOpacity
                                            onPress={resetCategoryFilters}
                                            style={styles.categoryFilterDropdownItem}
                                        >
                                            <Ionicons
                                                name="apps-outline"
                                                size={16}
                                                color={!hasActiveCategoryFilters ? '#0284c7' : theme.colors.textSecondary}
                                            />
                                            <Text
                                                style={[
                                                    styles.categoryFilterDropdownLabel,
                                                    !hasActiveCategoryFilters
                                                        ? styles.categoryFilterDropdownLabelActive
                                                        : null,
                                                ]}
                                            >
                                                All
                                            </Text>
                                            {!hasActiveCategoryFilters ? (
                                                <Ionicons name="checkmark" size={16} color="#0284c7" />
                                            ) : (
                                                <View style={styles.categoryFilterDropdownCheckSpacer} />
                                            )}
                                        </TouchableOpacity>
                                        {categoriesInFolder.map((category, index) => {
                                            const isActive = activeCategoryFilters.has(category);
                                            const isLast = index === categoriesInFolder.length - 1;
                                            return (
                                                <TouchableOpacity
                                                    key={category}
                                                    onPress={() => toggleCategoryFilter(category)}
                                                    style={[
                                                        styles.categoryFilterDropdownItem,
                                                        isLast ? styles.categoryFilterDropdownItemLast : null,
                                                    ]}
                                                >
                                                    <PlaceCategoryIcon
                                                        category={category}
                                                        size={16}
                                                        color={isActive ? '#0284c7' : theme.colors.textSecondary}
                                                    />
                                                    <Text
                                                        style={[
                                                            styles.categoryFilterDropdownLabel,
                                                            isActive ? styles.categoryFilterDropdownLabelActive : null,
                                                        ]}
                                                    >
                                                        {placeCategoryLabel(category)}
                                                    </Text>
                                                    <Text style={styles.categoryFilterDropdownCount}>
                                                        {categoryCountsInFolder.get(category) ?? 0}
                                                    </Text>
                                                    {isActive ? (
                                                        <Ionicons name="checkmark" size={16} color="#0284c7" />
                                                    ) : (
                                                        <View style={styles.categoryFilterDropdownCheckSpacer} />
                                                    )}
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                ) : null}
                            </View>
                        ) : null}

                        {!selectedFolder ? (
                            <View style={styles.librarySegmentedControl}>
                                <Reanimated.View
                                    pointerEvents="none"
                                    style={[
                                        styles.librarySegmentIndicator,
                                        librarySegmentIndicatorStyle,
                                    ]}
                                />
                                <TouchableOpacity
                                    onPress={() => handleVariantChange('countries')}
                                    style={[
                                        styles.librarySegment,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.librarySegmentText,
                                            activeVariant === 'countries' ? styles.librarySegmentTextActive : null,
                                        ]}
                                    >
                                        Countries
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => handleVariantChange('custom')}
                                    style={[
                                        styles.librarySegment,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.librarySegmentText,
                                            activeVariant === 'custom' ? styles.librarySegmentTextActive : null,
                                        ]}
                                    >
                                        Private
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : null}

                        {targetVariant === 'custom' && !selectedFolder ? (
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
                        ) : null}
                    </View>
                </View>
                </GestureDetector>

                {isCategoryFilterVisible && !isMemoSelectionMode && supportsCategoryFilter ? (
                    <Pressable
                        style={styles.categoryFilterBackdrop}
                        onPress={() => setIsCategoryFilterVisible(false)}
                    />
                ) : null}
                {isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder ? (
                    <Pressable
                        style={styles.categoryFilterBackdrop}
                        onPress={() => setIsBulkLibraryPickerVisible(false)}
                    />
                ) : null}

                {/* Body */}
                {!selectedFolder ? (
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
                ) : (
                    <Animated.View style={[styles.selectedFolderView, folderViewAnimatedStyle]}>
                        {isOwnCountryFolder && isShareLibraryVisible ? (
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
                        ) : null}

                        {selectedFolder.type === 'custom' ? (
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

                                {isGrantAccessVisible && canGrantEditAccess ? (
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
                                ) : null}

                                {isAddToFolderVisible ? (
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
                                            <FlatList
                                                data={libraryManageMemories}
                                                keyExtractor={(item) => `picker-${item.id}`}
                                                style={{ marginTop: 12, maxHeight: 320 }}
                                                nestedScrollEnabled
                                                ListEmptyComponent={
                                                    <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                                                        <Ionicons name="camera-outline" size={32} color={theme.colors.textMuted} />
                                                        <Text style={styles.emptyInlineText}>
                                                            Take a photo first, then you can place it in this library.
                                                        </Text>
                                                    </View>
                                                }
                                                ItemSeparatorComponent={() => (
                                                    <View style={{ height: 1, backgroundColor: theme.colors.border, marginVertical: 10 }} />
                                                )}
                                                renderItem={({ item }) => {
                                                    const isInCustomFolder = item.customFolderIds.includes(
                                                        selectedFolder.id
                                                    );
                                                    const displayTitle = (item.title || item.country || 'Unknown Location')
                                                        .split(',')[0]
                                                        .trim() || 'Unknown Location';
                                                    return (
                                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                            <ExpoImage
                                                                source={{ uri: item.uri }}
                                                                style={{ width: 62, height: 62, borderRadius: 16, backgroundColor: theme.colors.surfaceMuted }}
                                                                contentFit="cover"
                                                                cachePolicy="memory-disk"
                                                            />
                                                            <View style={{ flex: 1, marginLeft: 12 }}>
                                                                <Text style={styles.savedMemoTitle} numberOfLines={1}>
                                                                    {displayTitle}
                                                                </Text>
                                                                {item.description ? (
                                                                    <Text style={styles.savedMemoDescription} numberOfLines={1}>
                                                                        {item.description}
                                                                    </Text>
                                                                ) : null}
                                                            </View>
                                                            <TouchableOpacity
                                                                onPress={() => toggleMemoryInCustomFolder(item.id, selectedFolder.id)}
                                                                style={[
                                                                    styles.addRemoveButton,
                                                                    { backgroundColor: isInCustomFolder ? '#dcfce7' : '#dbeafe' },
                                                                ]}
                                                            >
                                                                <Text style={{ color: isInCustomFolder ? '#166534' : '#1d4ed8', fontWeight: '700' }}>
                                                                    {isInCustomFolder ? 'Remove' : 'Add'}
                                                                </Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    );
                                                }}
                                            />
                                        ) : (
                                            <View style={styles.libraryPlaceSearchContainer}>
                                                <View style={styles.libraryPlaceSearchInputRow}>
                                                    <Ionicons name="search" size={18} color={theme.colors.textMuted} />
                                                    <TextInput
                                                        value={libraryPlaceSearchQuery}
                                                        onChangeText={fetchLibraryPlaces}
                                                        placeholder="Search Google Maps"
                                                        placeholderTextColor={theme.colors.placeholder}
                                                        returnKeyType="search"
                                                        style={styles.libraryPlaceSearchInput}
                                                    />
                                                    {libraryPlaceSearchQuery.length > 0 ? (
                                                        <TouchableOpacity onPress={clearLibraryPlaceSearch}>
                                                            <Ionicons name="close-circle" size={20} color={theme.colors.borderStrong} />
                                                        </TouchableOpacity>
                                                    ) : null}
                                                </View>

                                                {isSearchingLibraryPlaces ? (
                                                    <Text style={styles.libraryPlaceSearchHint}>Searching places...</Text>
                                                ) : null}

                                                {libraryPlaceSearchResults.length > 0 ? (
                                                    <View style={styles.libraryPlaceResults}>
                                                        {libraryPlaceSearchResults.map((place) => (
                                                            <TouchableOpacity
                                                                key={place.place_id}
                                                                onPress={() => handleSelectLibraryPlace(place)}
                                                                style={styles.libraryPlaceResultItem}
                                                            >
                                                                <Text style={styles.libraryPlaceResultTitle}>
                                                                    {place.structured_formatting?.main_text ?? place.description}
                                                                </Text>
                                                                {place.structured_formatting?.secondary_text ? (
                                                                    <Text style={styles.libraryPlaceResultSubtitle}>
                                                                        {place.structured_formatting.secondary_text}
                                                                    </Text>
                                                                ) : null}
                                                            </TouchableOpacity>
                                                        ))}
                                                    </View>
                                                ) : null}

                                                {selectedLibraryPlace ? (
                                                    <View style={styles.selectedLibraryPlaceCard}>
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={styles.selectedLibraryPlaceTitle}>
                                                                {selectedLibraryPlace.title.split(',')[0].trim() || selectedLibraryPlace.title}
                                                            </Text>
                                                            <Text style={styles.selectedLibraryPlaceSubtitle}>
                                                                {selectedLibraryPlace.country || 'Unknown Location'}
                                                            </Text>
                                                        </View>
                                                        <TouchableOpacity
                                                            onPress={handleAddSelectedPlaceToLibrary}
                                                            disabled={isAddingLibraryPlace}
                                                            style={[
                                                                styles.addPlaceToLibraryButton,
                                                                isAddingLibraryPlace ? { opacity: 0.6 } : null,
                                                            ]}
                                                        >
                                                            <Text style={styles.addPlaceToLibraryButtonText}>
                                                                {isAddingLibraryPlace ? 'Adding...' : 'Add'}
                                                            </Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                ) : (
                                                    <Text style={styles.libraryPlaceSearchHint}>
                                                        Pick a Google Maps result, then add it directly to this library.
                                                    </Text>
                                                )}
                                            </View>
                                        )}
                                    </View>
                                ) : null}
                            </View>
                        ) : null}

                        {isOwnCountryFolder && countrySubFolders.length > 0 ? (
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
                        ) : null}

                        <FlatList
                            data={filteredFolderMemories}
                            numColumns={3}
                            key={`memo-grid-${selectedFolder.id}-${Array.from(activeCategoryFilters).sort().join(',')}`}
                            keyExtractor={(item) => item.id}
                            initialNumToRender={8}
                            maxToRenderPerBatch={8}
                            windowSize={5}
                            contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: tabBarHeight + 16, paddingTop: 0 }}
                            ListEmptyComponent={
                                supportsCategoryFilter && hasActiveCategoryFilters ? (
                                    <View style={styles.emptyFolderCard}>
                                        <Ionicons name="filter-outline" size={38} color={theme.colors.textMuted} />
                                        <Text style={styles.emptyInlineTitle}>
                                            No memos match this filter
                                        </Text>
                                        <Text style={styles.emptyInlineText}>
                                            Try selecting different place types or tap All to reset.
                                        </Text>
                                    </View>
                                ) : (
                                <View style={styles.emptyFolderCard}>
                                    <Ionicons name="folder-open-outline" size={38} color={theme.colors.textMuted} />
                                    <Text style={styles.emptyInlineTitle}>
                                        This folder is empty
                                    </Text>
                                    <Text style={styles.emptyInlineText}>
                                        {selectedFolder.type === 'country'
                                            ? 'New photos taken in this country will appear here automatically.'
                                            : selectedFolder.type === 'shared-country'
                                                ? 'Memos the owner saves in this country will appear here.'
                                                : selectedCustomFolder?.role === 'viewer'
                                                ? 'You have view-only access. Ask the owner to grant edit access if you should add photos.'
                                                : 'Use Add Memos to place photos inside this library.'}
                                    </Text>
                                </View>
                                )
                            }
                            renderItem={({ item, index }) => {
                                const POLAROID_ROTATIONS = [-2.5, 1.8, -1.3, 2.6, -1.8, 2.2, -2.8, 1.4];
                                const rotation = POLAROID_ROTATIONS[index % POLAROID_ROTATIONS.length];
                                const isSelected = selectedMemoIds.has(item.id);
                                const isDeletable = canDeleteMemory(item);
                                return (
                                    <TouchableOpacity
                                        onPress={() => {
                                            if (isMemoSelectionMode) {
                                                if (isDeletable) {
                                                    toggleMemoSelection(item.id);
                                                }
                                                return;
                                            }
                                            handleClose();
                                            jumpToLocation(item.latitude, item.longitude);
                                        }}
                                        disabled={isMemoSelectionMode && !isDeletable}
                                        style={{ flex: 1 / 3, padding: 10, opacity: isMemoSelectionMode && !isDeletable ? 0.45 : 1 }}
                                    >
                                        {/* Ambient (soft) shadow layer */}
                                        <View style={[styles.memoGridAmbientShadow, { transform: [{ rotate: `${rotation}deg` }] }]}>
                                            {/* Directional (crisp) shadow layer + polaroid body */}
                                            <View style={[
                                                styles.memoGridItem,
                                                isMemoSelectionMode && isSelected ? styles.memoGridItemSelected : null,
                                            ]}>
                                                <View style={styles.memoGridImageFrame}>
                                                    <ExpoImage
                                                        source={{ uri: pinImageUri(item) || item.uri }}
                                                        style={styles.memoGridPhoto}
                                                        contentFit="cover"
                                                        cachePolicy="memory-disk"
                                                        allowDownscaling
                                                        recyclingKey={item.thumb_uri || item.id}
                                                        placeholder={PLACEHOLDER_URL}
                                                    />
                                                    {isMemoSelectionMode && isDeletable ? (
                                                        <View style={[
                                                            styles.memoSelectionBadge,
                                                            isSelected ? styles.memoSelectionBadgeSelected : null,
                                                        ]}>
                                                            {isSelected ? (
                                                                <Ionicons name="checkmark" size={14} color="white" />
                                                            ) : null}
                                                        </View>
                                                    ) : null}
                                                </View>
                                                {item.title || item.placeCategory ? (
                                                    <View style={styles.memoGridTitleRow}>
                                                        {item.placeCategory ? (
                                                            <View style={styles.memoCategoryBadge}>
                                                                <PlaceCategoryIcon
                                                                    category={item.placeCategory}
                                                                    size={14}
                                                                    color="#374151"
                                                                />
                                                            </View>
                                                        ) : null}
                                                        {item.title ? (
                                                            <Text numberOfLines={1} style={styles.memoGridTitle}>
                                                                {item.title}
                                                            </Text>
                                                        ) : null}
                                                    </View>
                                                ) : null}
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            }}
                        />
                    </Animated.View>
                )}
            </SafeAreaView>
    );

    if (enableSwipeToClose || usesSheet) {
        if (!sheetMounted) return null;
        return (
            <View style={styles.sheetOverlay} pointerEvents={visible ? 'box-none' : 'none'}>
                <Reanimated.View
                    pointerEvents={visible ? 'auto' : 'none'}
                    style={[styles.sheetBackdrop, backdropAnimatedStyle]}
                />
                <Reanimated.View
                    pointerEvents={visible ? 'auto' : 'none'}
                    style={[styles.sheetOverlayPanel, dismissAnimatedStyle]}
                >
                    {gridReady ? libraryContent : <LibrarySheetSkeleton />}
                </Reanimated.View>
            </View>
        );
    }

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visible}
            onRequestClose={handleClose}
        >
            <View style={{ flex: 1, backgroundColor: theme.colors.backgroundSoft }}>
                {libraryContent}
            </View>
        </Modal>
    );
}
