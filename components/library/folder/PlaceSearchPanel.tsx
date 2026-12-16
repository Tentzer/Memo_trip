import { useAppTheme } from '@/context/ThemeContext';
import { type GooglePlaceDetails, type PlacePrediction } from '@/lib/googlePlaces';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { type LibraryStyles } from '@/components/library/styles';

interface PlaceSearchPanelProps {
    styles: LibraryStyles;
    libraryPlaceSearchQuery: string;
    fetchLibraryPlaces: (text: string) => void;
    clearLibraryPlaceSearch: () => void;
    isSearchingLibraryPlaces: boolean;
    libraryPlaceSearchResults: PlacePrediction[];
    handleSelectLibraryPlace: (prediction: PlacePrediction) => Promise<void>;
    selectedLibraryPlace: GooglePlaceDetails | null;
    handleAddSelectedPlaceToLibrary: () => Promise<void>;
    isAddingLibraryPlace: boolean;
}

export default function PlaceSearchPanel({
    styles,
    libraryPlaceSearchQuery,
    fetchLibraryPlaces,
    clearLibraryPlaceSearch,
    isSearchingLibraryPlaces,
    libraryPlaceSearchResults,
    handleSelectLibraryPlace,
    selectedLibraryPlace,
    handleAddSelectedPlaceToLibrary,
    isAddingLibraryPlace,
}: PlaceSearchPanelProps) {
    const { theme } = useAppTheme();
    return (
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
    );
}
