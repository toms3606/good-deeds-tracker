import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DeedRow } from '../../components/DeedRow';
import { Button } from '../../components/ui';
import { monthOf, monthTitle, monthWeeks, shiftMonth } from '../../lib/calendar';
import { formatDay, toDay, type Day, type Deed } from '../../lib/deeds';
import { useDeeds } from '../../lib/DeedsContext';
import { useTheme } from '../../lib/theme';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const t = useTheme();
  const { deeds, edit } = useDeeds();
  const today = toDay(new Date());
  const [selected, setSelected] = useState<Day>(today);
  const [month, setMonth] = useState(monthOf(today));
  const [saveFailed, setSaveFailed] = useState(false);

  const byDay = new Map<Day, Deed[]>();
  for (const deed of deeds) byDay.set(deed.day, [...(byDay.get(deed.day) ?? []), deed]);
  const chosen = byDay.get(selected) ?? [];

  const toggle = (deed: Deed) =>
    edit(deed, { completed: !deed.completed }).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[styles.title, { color: t.text }]}>
        {monthTitle(month)}
      </Text>
      <View style={styles.pair}>
        <View style={styles.half}>
          <Button kind="plain" label="Previous month" onPress={() => setMonth(shiftMonth(month, -1))} />
        </View>
        <View style={styles.half}>
          <Button kind="plain" label="Next month" onPress={() => setMonth(shiftMonth(month, 1))} />
        </View>
      </View>

      <View>
        <View style={styles.week} aria-hidden>
          {WEEKDAYS.map((name) => (
            <Text key={name} style={[styles.weekday, { color: t.muted }]}>
              {name}
            </Text>
          ))}
        </View>
        {monthWeeks(month).map((week, i) => (
          <View key={i} style={styles.week}>
            {week.map((day, j) => {
              if (!day) return <View key={j} style={styles.blank} />;
              const list = byDay.get(day) ?? [];
              const on = day === selected;
              const count = list.length === 1 ? '1 deed' : `${list.length} deeds`;
              return (
                <Pressable
                  key={day}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${formatDay(day, today)}, ${list.length ? count : 'no deeds'}`}
                  onPress={() => setSelected(day)}
                  style={[
                    styles.day,
                    { borderColor: on ? t.primary : 'transparent', backgroundColor: on ? t.selected : 'transparent' },
                  ]}
                >
                  <Text style={{ color: day === today ? t.primary : t.text, fontSize: 17, fontWeight: day === today ? '800' : '400' }}>
                    {Number(day.slice(8))}
                  </Text>
                  <View style={styles.dots}>
                    {list.slice(0, 3).map((d) => (
                      <View
                        key={d.id}
                        style={[styles.dot, { borderColor: t.primary, backgroundColor: d.completed ? t.primary : 'transparent' }]}
                      />
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <Text style={{ color: t.muted, fontSize: 15, marginTop: 8 }}>Filled dots are done. Open dots are planned.</Text>
      </View>

      <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>
        {formatDay(selected, today)}
      </Text>
      {chosen.length === 0 && <Text style={{ color: t.muted, fontSize: 16 }}>Nothing on this day yet.</Text>}
      {chosen.map((deed) => (
        <DeedRow key={deed.id} deed={deed} onToggle={() => toggle(deed)} />
      ))}
      {saveFailed && (
        <Text accessibilityRole="alert" style={{ color: t.danger, fontSize: 16 }}>
          That change was not saved. Please try again.
        </Text>
      )}
      <Button
        label="Add a deed on this day"
        onPress={() => router.push({ pathname: '/deed/[id]', params: { id: 'new', day: selected } })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 14 },
  title: { fontSize: 20, fontWeight: '700' },
  pair: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontSize: 14, paddingVertical: 6 },
  day: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: 12, gap: 3 },
  blank: { flex: 1 },
  dots: { flexDirection: 'row', gap: 3, height: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5 },
});
