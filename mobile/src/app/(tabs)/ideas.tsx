import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CityPicker } from '../../components/CityPicker';
import { IDEAS } from '../../lib/ideas';
import { COMMUNITY_SITES, nearbySearches } from '../../lib/nearby';
import type { City } from '../../lib/places';
import { useTheme } from '../../lib/theme';

export default function IdeasScreen() {
  const t = useTheme();
  return (
    <FlatList
      data={IDEAS}
      keyExtractor={(idea) => idea}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={<Header />}
      renderItem={({ item }) => (
        <Card
          label={item}
          role="button"
          hint="Starts a new deed with this idea"
          onPress={() => router.push({ pathname: '/deed/[id]', params: { id: 'new', title: item.replace(/\.$/, '') } })}
        />
      )}
      style={{ backgroundColor: t.background }}
    />
  );
}

function Header() {
  const t = useTheme();
  const [city, setCity] = useState<City | null>(null);
  const [failed, setFailed] = useState(false);
  const open = (url: string) =>
    Linking.openURL(url).then(
      () => setFailed(false),
      () => setFailed(true),
    );
  const heading = [styles.heading, { color: t.text }];
  const note = { color: t.muted, fontSize: 16 };
  return (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={heading}>
        Help near you
      </Text>
      <Text style={note}>Choose where you are, at home or traveling.</Text>
      <CityPicker label="City to search near" value={city} onChange={setCity} />
      {city && (
        <>
          <Text style={note}>Each opens a web search.</Text>
          {nearbySearches(city).map(({ label, url }) => (
            <Card key={label} label={label} role="link" onPress={() => open(url)} />
          ))}
          <Text style={note}>Or look on a community site.</Text>
          {COMMUNITY_SITES.map(({ label, url }) => (
            <Card key={label} label={label} role="link" onPress={() => open(url)} />
          ))}
          {failed && (
            <Text accessibilityRole="alert" style={{ color: t.danger, fontSize: 16 }}>
              That page could not be opened.
            </Text>
          )}
        </>
      )}
      <Text accessibilityRole="header" style={heading}>
        Ideas for anywhere
      </Text>
      <Text style={note}>Tap an idea to add it to your deeds.</Text>
    </View>
  );
}

function Card({ label, role, hint, onPress }: { label: string; role: 'button' | 'link'; hint?: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityHint={hint}
      onPress={onPress}
      style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
    >
      <Text style={{ color: role === 'link' ? t.primary : t.text, fontSize: 17, lineHeight: 24 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  header: { gap: 10 },
  heading: { fontSize: 20, fontWeight: '700', marginTop: 6 },
  card: { padding: 16, borderWidth: 1, borderRadius: 14 },
});
