import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../lib/theme';

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'plain' | 'danger';
  disabled?: boolean;
}) {
  const t = useTheme();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: primary ? t.primary : t.card, borderColor: primary ? t.primary : t.border },
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text
        style={[styles.buttonText, { color: primary ? t.onPrimary : kind === 'danger' ? t.danger : t.text }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.choices}>
      {options.map((option) => {
        const checked = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            aria-checked={checked}
            onPress={() => onChange(option)}
            style={[
              styles.choice,
              { backgroundColor: checked ? t.selected : t.card, borderColor: checked ? t.primary : t.border },
            ]}
          >
            <Text style={{ color: t.text, fontSize: 16, fontWeight: checked ? '700' : '400' }}>
              {checked ? '✓ ' : ''}
              {option[0].toUpperCase() + option.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Message({ title, children }: { title: string; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.message}>
      <Text style={{ color: t.text, fontSize: 18, fontWeight: '600', textAlign: 'center' }}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 24, borderWidth: 1, justifyContent: 'center' },
  message: { padding: 24, gap: 12 },
});
