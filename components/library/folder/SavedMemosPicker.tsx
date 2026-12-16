import { type Memory } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import type { LibraryFolder } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface SavedMemosPickerProps {
    libraryManageMemories: Memory[];
    styles: LibraryStyles;
    selectedFolder: LibraryFolder;
    toggleMemoryInCustomFolder: (memoryId: string, folderId: string) => Promise<void>;
}

export default function SavedMemosPicker({
    libraryManageMemories,
    styles,
    selectedFolder,
    toggleMemoryInCustomFolder,
}: SavedMemosPickerProps) {
    const { theme } = useAppTheme();
    return (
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
    );
}
