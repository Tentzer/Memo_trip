import { StyleSheet, View } from 'react-native';

export default function LibrarySheetSkeleton() {
    return (
        <View style={librarySkeletonStyles.wrap}>
            <View style={librarySkeletonStyles.handle} />
            <View style={librarySkeletonStyles.title} />
            <View style={librarySkeletonStyles.grid}>
                <View style={librarySkeletonStyles.card} />
                <View style={librarySkeletonStyles.card} />
                <View style={librarySkeletonStyles.card} />
                <View style={librarySkeletonStyles.card} />
            </View>
        </View>
    );
}

const librarySkeletonStyles = StyleSheet.create({
    wrap: { flex: 1, paddingHorizontal: 20, paddingTop: 16, gap: 16 },
    handle: {
        alignSelf: 'center',
        width: 44,
        height: 5,
        borderRadius: 999,
        backgroundColor: '#CBD5E1',
    },
    title: {
        alignSelf: 'center',
        width: 140,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#E2E8F0',
    },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
    card: { width: '48%', aspectRatio: 1.2, borderRadius: 18, backgroundColor: '#E2E8F0' },
});
