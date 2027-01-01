import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { IDEAS } from '../../lib/ideas';
import { useTheme } from '../../lib/theme';

export default function IdeasScreen() {
  const t = useTheme();
  return (
    <FlatList
      data={IDEAS}
      keyExtractor={(idea) => idea}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <Text style={{ color: t.muted, fontSize: 16, marginBottom: 6 }}>Tap an idea to add it to your deeds.</Text>
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Starts a new deed with this idea"
          onPress={() => router.push({ pathname: '/deed/[id]', params: { id: 'new', title: item.replace(/\.$/, '') } })}
          style={[styles.idea, { backgroundColor: t.card, borderColor: t.border }]}
        >
          <Text style={{ color: t.text, fontSize: 17, lineHeight: 24 }}>{item}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  idea: { padding: 16, borderWidth: 1, borderRadius: 14 },
});
