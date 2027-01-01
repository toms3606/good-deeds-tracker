import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { Button, Message } from '../../components/ui';
import { formatDay, splitDeeds, toDay, type Deed } from '../../lib/deeds';
import { useDeeds } from '../../lib/DeedsContext';
import { useTheme } from '../../lib/theme';

export default function DeedsScreen() {
  const t = useTheme();
  const { status, deeds, reload, edit } = useDeeds();
  const [saveFailed, setSaveFailed] = useState(false);

  if (status === 'loading') return <ActivityIndicator style={{ marginTop: 48 }} accessibilityLabel="Loading" />;
  if (status === 'error') {
    return (
      <Message title="Your deeds could not be opened.">
        <Text style={{ color: t.muted, fontSize: 16, textAlign: 'center' }}>They are still on your phone.</Text>
        <Button label="Try again" onPress={reload} />
      </Message>
    );
  }

  const { planned, done } = splitDeeds(deeds);
  const sections = [
    { title: 'Planned', data: planned },
    { title: 'Done', data: done },
  ].filter((s) => s.data.length > 0);

  const toggle = (deed: Deed) =>
    edit(deed, { completed: !deed.completed }).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );

  return (
    <View style={{ flex: 1 }}>
      <SectionList
        sections={sections}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <Message title="No deeds yet">
            <Text style={{ color: t.muted, fontSize: 16, textAlign: 'center' }}>
              Add something kind you did, or plan one for later.
            </Text>
          </Message>
        }
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" style={[styles.heading, { color: t.text }]}>
            {section.title} ({section.data.length})
          </Text>
        )}
        renderItem={({ item }) => <DeedRow deed={item} onToggle={() => toggle(item)} />}
      />
      <View style={[styles.footer, { borderColor: t.border, backgroundColor: t.card }]}>
        {saveFailed && (
          <Text accessibilityRole="alert" style={{ color: t.danger, fontSize: 16 }}>
            That change was not saved. Please try again.
          </Text>
        )}
        <Button label="Add a deed" onPress={() => router.push('/deed/new')} />
      </View>
    </View>
  );
}

function DeedRow({ deed, onToggle }: { deed: Deed; onToggle: () => void }) {
  const t = useTheme();
  const details = [formatDay(deed.day, toDay(new Date())), deed.recipient && `For ${deed.recipient}`, deed.category]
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
  list: { padding: 16, gap: 10 },
  heading: { fontSize: 20, fontWeight: '700', marginTop: 8 },
  row: { flexDirection: 'row', borderWidth: 1, borderRadius: 14 },
  checkArea: { width: 56, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, paddingVertical: 12, paddingRight: 16, gap: 4, justifyContent: 'center' },
  footer: { padding: 16, gap: 10, borderTopWidth: 1 },
});
