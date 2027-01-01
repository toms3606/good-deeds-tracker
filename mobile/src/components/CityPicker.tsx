import { useDeferredValue, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { findMyCity } from '../lib/location';
import { cityKey, cityLabel, searchCities, type City } from '../lib/places';
import { useTheme } from '../lib/theme';
import { Button } from './ui';

export function CityPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: City | null;
  onChange: (city: City | null) => void;
}) {
  const t = useTheme();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const search = useDeferredValue(query);
  const matches = useMemo(() => searchCities(search), [search]);

  const choose = (city: City) => {
    setQuery('');
    setError('');
    onChange(city);
  };

  const locate = async () => {
    setBusy(true);
    setError('');
    try {
      choose(await findMyCity());
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  if (value) {
    return (
      <View style={styles.chosen}>
        <Text style={{ color: t.text, fontSize: 18, flex: 1 }}>{cityLabel(value)}</Text>
        <Button kind="plain" label="Change city" onPress={() => onChange(null)} />
      </View>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      <TextInput
        accessibilityLabel={label}
        value={query}
        onChangeText={setQuery}
        placeholder="Type a city"
        placeholderTextColor={t.muted}
        autoCorrect={false}
        style={[styles.input, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
      />
      {matches.map((city) => (
        <Pressable
          key={cityKey(city)}
          accessibilityRole="button"
          onPress={() => choose(city)}
          style={[styles.match, { backgroundColor: t.card, borderColor: t.border }]}
        >
          <Text style={{ color: t.text, fontSize: 17 }}>{cityLabel(city)}</Text>
        </Pressable>
      ))}
      {search === query && query.trim().length > 1 && matches.length === 0 && (
        <Text accessibilityLiveRegion="polite" style={{ color: t.muted, fontSize: 16 }}>
          No match. Try a larger town nearby.
        </Text>
      )}
      <Button kind="plain" label={busy ? 'Finding your city…' : 'Use my current city'} disabled={busy} onPress={locate} />
      {error !== '' && (
        <Text accessibilityRole="alert" style={{ color: t.danger, fontSize: 16 }}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chosen: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  match: { minHeight: 48, justifyContent: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
});
