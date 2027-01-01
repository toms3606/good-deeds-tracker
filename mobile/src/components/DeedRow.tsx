import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDay, toDay, type Deed } from '../lib/deeds';
import { cityLabel } from '../lib/places';
import { useTheme } from '../lib/theme';

export function DeedRow({ deed, onToggle }: { deed: Deed; onToggle: () => void }) {
  const t = useTheme();
  const details = [
    formatDay(deed.day, toDay(new Date())),
    deed.recipient && `For ${deed.recipient}`,
    deed.category,
    deed.city && cityLabel(deed.city),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={[styles.row, { backgroundColor: t.card, borderColor: t.border }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: deed.completed }}
        aria-checked={deed.completed}
        accessibilityLabel={`${deed.title}, done`}
        onPress={onToggle}
        style={styles.checkArea}
      >
        <View
          style={[styles.check, { borderColor: t.primary, backgroundColor: deed.completed ? t.primary : 'transparent' }]}
        >
          {deed.completed && <Text style={{ color: t.onPrimary, fontWeight: '700' }}>✓</Text>}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens this deed to edit or delete"
        onPress={() => router.push({ pathname: '/deed/[id]', params: { id: deed.id } })}
        style={styles.rowText}
      >
        <Text style={{ color: t.text, fontSize: 17, fontWeight: '600' }}>{deed.title}</Text>
        <Text style={{ color: t.muted, fontSize: 15 }}>{details}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: 1, borderRadius: 14 },
  checkArea: { width: 56, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, paddingVertical: 12, paddingRight: 16, gap: 4, justifyContent: 'center' },
});
