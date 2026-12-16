import { type CustomFolder } from '@/context/MemoryContext';
import { useAppTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { type LibraryStyles } from '@/components/library/styles';

interface BulkLibraryPickerDropdownProps {
    isBulkLibraryPickerVisible: boolean;
    isMemoSelectionMode: boolean;
    isOwnCountryFolder: boolean;
    styles: LibraryStyles;
    curatableCustomFolders: CustomFolder[];
    handleBulkAddToLibrary: (folderId: string) => Promise<void>;
}

export default function BulkLibraryPickerDropdown({
    isBulkLibraryPickerVisible,
    isMemoSelectionMode,
    isOwnCountryFolder,
    styles,
    curatableCustomFolders,
    handleBulkAddToLibrary,
}: BulkLibraryPickerDropdownProps) {
    const { theme } = useAppTheme();
    return (
        isBulkLibraryPickerVisible && isMemoSelectionMode && isOwnCountryFolder ? (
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
        ) : null
    );
}
