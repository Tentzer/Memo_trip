import { Text, TouchableOpacity, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import type { LibraryFolder, LibraryVariant } from '@/components/library/types';
import { type LibraryStyles } from '@/components/library/styles';

interface VariantSegmentedControlProps {
    selectedFolder: LibraryFolder | null;
    styles: LibraryStyles;
    librarySegmentIndicatorStyle: { transform: { translateX: number; }[]; };
    handleVariantChange: (nextVariant: LibraryVariant) => void;
    activeVariant: LibraryVariant;
}

export default function VariantSegmentedControl({
    selectedFolder,
    styles,
    librarySegmentIndicatorStyle,
    handleVariantChange,
    activeVariant,
}: VariantSegmentedControlProps) {
    return (
        !selectedFolder ? (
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
        ) : null
    );
}
