import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CityPicker } from '../../components/CityPicker';
import { Button, Choices, Message } from '../../components/ui';
import { addToGoogleCalendar, canDownloadEvent, downloadEvent } from '../../lib/addToCalendar';
import { canShare, shareDeed } from '../../lib/share';
import { confirmDelete } from '../../lib/confirm';
import { addDays, CATEGORIES, formatDay, IMPACTS, newDeedInput, toDay, type Deed, type DeedInput } from '../../lib/deeds';
import { useDeeds } from '../../lib/DeedsContext';
import { useTheme } from '../../lib/theme';

const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function DeedScreen() {
  const { id, title, day } = useLocalSearchParams<{ id: string; title?: string; day?: string }>();
  const { status, deeds } = useDeeds();
  const isNew = id === 'new';
  const deed = deeds.find((d) => d.id === id);

  if (!isNew && status === 'loading') return <ActivityIndicator style={{ marginTop: 48 }} accessibilityLabel="Loading" />;
  if (!isNew && !deed) {
    return (
      <Message title="This deed is no longer here.">
        <Button label="Back to my deeds" onPress={close} />
      </Message>
    );
  }
  return (
    <>
      <Stack.Screen options={{ title: isNew ? 'Add a deed' : 'Edit deed' }} />
      <DeedForm key={id} deed={deed} startTitle={title} startDay={day} />
    </>
  );
}

function DeedForm({ deed, startTitle, startDay }: { deed?: Deed; startTitle?: string; startDay?: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { add, edit, remove } = useDeeds();
  const today = toDay(new Date());
  const [input, setInput] = useState<DeedInput>(deed ?? newDeedInput(startDay ?? today, startTitle));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (changes: Partial<DeedInput>) => setInput((current) => ({ ...current, ...changes }));

  const run = async (action: () => Promise<void>, failure: string) => {
    setBusy(true);
    setError('');
    try {
      await action();
      close();
    } catch {
      setError(failure);
      setBusy(false);
    }
  };

  const save = (completed: boolean) => {
    if (!input.title.trim()) {
      setError('Write what the good deed is first.');
      return;
    }
    const next = { ...input, completed };
    run(() => (deed ? edit(deed, next) : add(next)), 'This deed was not saved. Please try again.');
  };

  const field = [styles.input, { backgroundColor: t.card, borderColor: t.border, color: t.text }];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + 24 }]}
      >
        <Field label="What is the good deed?">
          <TextInput
            accessibilityLabel="What is the good deed?"
            value={input.title}
            onChangeText={(title) => set({ title })}
            placeholder="Helped a neighbor with groceries"
            placeholderTextColor={t.muted}
            multiline
            style={field}
          />
        </Field>

        <Field label="When?">
          <Text accessibilityLiveRegion="polite" style={{ color: t.text, fontSize: 18 }}>
            {formatDay(input.day, today)}
          </Text>
          <View style={styles.pair}>
            <View style={styles.half}>
              <Button kind="plain" label="Day earlier" onPress={() => set({ day: addDays(input.day, -1) })} />
            </View>
            <View style={styles.half}>
              <Button kind="plain" label="Day later" onPress={() => set({ day: addDays(input.day, 1) })} />
            </View>
          </View>
        </Field>

        <Field label="Who is it for? (optional)">
          <TextInput
            accessibilityLabel="Who is it for? Optional"
            value={input.recipient}
            onChangeText={(recipient) => set({ recipient })}
            style={field}
          />
        </Field>

        <Field label="City (optional)">
          <CityPicker label="City. Optional" value={input.city} onChange={(city) => set({ city })} />
        </Field>

        <Field label="Category (optional)">
          <Choices
            label="Category"
            options={CATEGORIES}
            value={input.category}
            onChange={(category) => set({ category: category === input.category ? null : category })}
          />
        </Field>

        <Field label="Impact">
          <Choices label="Impact" options={IMPACTS} value={input.impact} onChange={(impact) => set({ impact })} />
        </Field>

        <Field label="Notes (optional)">
          <TextInput
            accessibilityLabel="Notes. Optional"
            value={input.notes}
            onChangeText={(notes) => set({ notes })}
            multiline
            style={[field, { minHeight: 96, textAlignVertical: 'top' }]}
          />
        </Field>

        {error !== '' && (
          <Text accessibilityRole="alert" style={{ color: t.danger, fontSize: 16 }}>
            {error}
          </Text>
        )}

        {deed ? (
          <>
            <Button label="Save changes" disabled={busy} onPress={() => save(input.completed)} />
            {canShare && (
              <Button
                kind="plain"
                label={input.completed ? 'Share this deed' : 'Ask friends to help'}
                onPress={() => shareDeed(input).catch(() => setError('The share menu could not be opened.'))}
              />
            )}
            {!deed.completed && (
              <>
                <Button
                  kind="plain"
                  label="Add to Google Calendar"
                  onPress={() =>
                    addToGoogleCalendar({ ...deed, ...input }).catch(() => setError('Google Calendar could not be opened.'))
                  }
                />
                {canDownloadEvent && (
                  <Button
                    kind="plain"
                    label="Add to Apple or other calendar"
                    onPress={() => downloadEvent({ ...deed, ...input })}
                  />
                )}
              </>
            )}
            <Button
              kind="danger"
              label="Delete deed"
              disabled={busy}
              onPress={() =>
                confirmDelete(deed.title, () =>
                  run(() => remove(deed.id), 'This deed was not deleted. Please try again.'),
                )
              }
            />
          </>
        ) : (
          <>
            <Button label="I did this" disabled={busy} onPress={() => save(true)} />
            <Button kind="plain" label="Plan it for later" disabled={busy} onPress={() => save(false)} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: t.text, fontSize: 16, fontWeight: '600' }}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { padding: 16, gap: 22 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
