import { type GooglePlaceDetails, type PlacePrediction } from '@/lib/googlePlaces';
import { getPlacesClient } from '@/lib/places/client';
import { hintForPrediction } from '@/lib/places/braveProvider';
import { placePhotoUri } from '@/lib/places/placePhoto';
import { PLACE_SEARCH_DEBOUNCE_MS } from '@/lib/places/providerName';
import { type MemoryPlaceCategory } from '@/types/memory';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import { PLACEHOLDER_URL } from '@/components/library/constants';
import type { LibraryFolder, AddMemosTab } from '@/components/library/types';

interface UseLibraryPlaceSearchArgs {
    selectedFolder: LibraryFolder | null;
    addPlaceMemory: (photoUri: string, lat: number, lng: number, country: string, description?: string | undefined, title?: string | undefined, options?: { customFolderIds?: string[] | undefined; placeCategory?: MemoryPlaceCategory | undefined; } | undefined) => Promise<void>;
    setAddMemosTab: React.Dispatch<React.SetStateAction<AddMemosTab>>;
}

export function useLibraryPlaceSearch({
    selectedFolder,
    addPlaceMemory,
    setAddMemosTab,
}: UseLibraryPlaceSearchArgs) {
    const [libraryPlaceSearchQuery, setLibraryPlaceSearchQuery] = useState('');
    const [libraryPlaceSearchResults, setLibraryPlaceSearchResults] = useState<PlacePrediction[]>([]);
    const [selectedLibraryPlace, setSelectedLibraryPlace] = useState<GooglePlaceDetails | null>(null);
    const [isSearchingLibraryPlaces, setIsSearchingLibraryPlaces] = useState(false);
    const [isAddingLibraryPlace, setIsAddingLibraryPlace] = useState(false);

    const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

    const librarySearchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const librarySearchSeqRef = useRef(0);
    useEffect(() => () => {
        if (librarySearchTimerRef.current) clearTimeout(librarySearchTimerRef.current);
    }, []);

    const clearLibraryPlaceSearch = useCallback(() => {
        if (librarySearchTimerRef.current) clearTimeout(librarySearchTimerRef.current);
        librarySearchSeqRef.current += 1;
        setLibraryPlaceSearchQuery('');
        setLibraryPlaceSearchResults([]);
        setSelectedLibraryPlace(null);
    }, []);

    const fetchLibraryPlaces = useCallback((text: string) => {
        setLibraryPlaceSearchQuery(text);
        setSelectedLibraryPlace(null);
        if (librarySearchTimerRef.current) clearTimeout(librarySearchTimerRef.current);
        if (text.trim().length < 3) {
            librarySearchSeqRef.current += 1;
            setLibraryPlaceSearchResults([]);
            setIsSearchingLibraryPlaces(false);
            return;
        }

        const seq = ++librarySearchSeqRef.current;
        setIsSearchingLibraryPlaces(true);
        librarySearchTimerRef.current = setTimeout(() => {
            void (async () => {
                try {
                    const predictions = await getPlacesClient().search(text);
                    if (seq !== librarySearchSeqRef.current) return;
                    setLibraryPlaceSearchResults(predictions);
                } catch (error) {
                    console.error('Library place search failed:', error);
                    if (seq === librarySearchSeqRef.current) {
                        Alert.alert('Search failed', 'Could not search places right now.');
                    }
                } finally {
                    if (seq === librarySearchSeqRef.current) setIsSearchingLibraryPlaces(false);
                }
            })();
        }, PLACE_SEARCH_DEBOUNCE_MS);
    }, []);

    const handleSelectLibraryPlace = useCallback(async (prediction: PlacePrediction) => {
        setIsSearchingLibraryPlaces(true);
        try {
            const hint = hintForPrediction(prediction);
            const client = getPlacesClient();
            const place = await client.details(prediction.place_id, hint);
            if (!place) {
                Alert.alert('Place not found', 'Could not load this place.');
                return;
            }
            const photos = await client.photos(prediction.place_id, hint);
            setSelectedLibraryPlace({
                ...place,
                title: place.title || prediction.description,
                photoReference: photos[0] ?? null,
                category: place.category ?? prediction.category,
            });
            setLibraryPlaceSearchQuery(prediction.description);
            setLibraryPlaceSearchResults([]);
            Keyboard.dismiss();
        } catch (error) {
            console.error('Library place details failed:', error);
            Alert.alert('Place not found', 'Could not load this place.');
        } finally {
            setIsSearchingLibraryPlaces(false);
        }
    }, []);

    const handleAddSelectedPlaceToLibrary = useCallback(async () => {
        if (!selectedFolder || selectedFolder.type !== 'custom' || !selectedLibraryPlace) return;

        const photoUri = placePhotoUri(selectedLibraryPlace.photoReference, GOOGLE_API_KEY) ?? PLACEHOLDER_URL;

        setIsAddingLibraryPlace(true);
        try {
            await addPlaceMemory(
                photoUri,
                selectedLibraryPlace.latitude,
                selectedLibraryPlace.longitude,
                selectedLibraryPlace.country ?? '',
                undefined,
                selectedLibraryPlace.title,
                {
                    customFolderIds: [selectedFolder.id],
                    placeCategory: selectedLibraryPlace.category,
                }
            );
            Alert.alert('Place added', `${selectedLibraryPlace.title.split(',')[0].trim()} was added to ${selectedFolder.name}.`);
            clearLibraryPlaceSearch();
            setAddMemosTab('saved');
        } catch (error) {
            console.error('Library place save failed:', error);
            Alert.alert('Library not updated', 'The place was saved to your memos, but could not be added to this library.');
        } finally {
            setIsAddingLibraryPlace(false);
        }
    }, [
        selectedFolder,
        selectedLibraryPlace,
        GOOGLE_API_KEY,
        addPlaceMemory,
        clearLibraryPlaceSearch,
        setAddMemosTab,
    ]);

    return { libraryPlaceSearchQuery, libraryPlaceSearchResults, selectedLibraryPlace, isSearchingLibraryPlaces, isAddingLibraryPlace, clearLibraryPlaceSearch, fetchLibraryPlaces, handleSelectLibraryPlace, handleAddSelectedPlaceToLibrary };
}
