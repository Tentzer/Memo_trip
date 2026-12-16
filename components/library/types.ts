import type { CustomFolder, Memory } from '@/context/MemoryContext';
import type { MemoryPlaceCategory } from '@/types/memory';

/** `shared-country` is a country folder someone shared with you; its memos live in a library. */
export type LibraryFolderType = 'country' | 'custom' | 'shared-country';

export type LibraryFolder = {
    id: string;
    name: string;
    type: LibraryFolderType;
    memoCount: number;
    owner_id?: string;
    role?: 'owner' | 'viewer' | 'editor';
    isShared?: boolean;
    coverImageUrl?: string | null;
};

export type AddMemosTab = 'saved' | 'search';
export type LibraryVariant = 'countries' | 'custom';

export interface LibraryModalProps {
    visible: boolean;
    onClose: () => void;
    enableSwipeToClose?: boolean;
    memories: Memory[];
    sharedLibraryMemories: Memory[];
    customFolders: CustomFolder[];
    createCustomFolder: (name: string) => Promise<{ success: boolean; message?: string }>;
    removeLibrary: (folderId: string) => Promise<{ success: boolean; message?: string }>;
    shareCustomFolder: (recipientInput: string, folderId: string) => Promise<void>;
    shareCountryFolder: (recipientInput: string, countryName: string) => Promise<void>;
    grantLibraryEditAccess: (recipientInput: string, folderId: string) => Promise<void>;
    addPlaceMemory: (
        photoUri: string,
        lat: number,
        lng: number,
        country: string,
        description?: string,
        title?: string,
        options?: { customFolderIds?: string[]; placeCategory?: MemoryPlaceCategory }
    ) => Promise<void>;
    toggleMemoryInCustomFolder: (memoryId: string, folderId: string) => Promise<void>;
    addMemoriesToCustomFolder: (
        memoryIds: string[],
        folderId: string,
    ) => Promise<{ added: number; skipped: number; error?: string }>;
    updateCustomFolderCover: (folderId: string) => Promise<{ success: boolean; message?: string }>;
    jumpToLocation: (lat: number, lng: number) => void;
    onShowFolderOnMap: (folderId: string, folderType: 'country' | 'custom', folderName: string) => void;
    deleteMemory: (memoryId: string) => void;
    variant?: LibraryVariant;
}
