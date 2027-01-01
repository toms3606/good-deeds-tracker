import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from 'react-native';
import { DeedRow } from '../../components/DeedRow';
import { Button, Message } from '../../components/ui';
import { splitDeeds, type Deed } from '../../lib/deeds';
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

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  heading: { fontSize: 20, fontWeight: '700', marginTop: 8 },
  footer: { padding: 16, gap: 10, borderTopWidth: 1 },
});
