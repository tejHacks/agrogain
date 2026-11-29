import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions, type StyleProp, type ViewStyle } from 'react-native';

import { C, R } from '@/constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={s.title}>{children}</Text>;
}

export function Section({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.section}>{children}</Text>
      {right}
    </View>
  );
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[s.muted, style]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  icon,
  variant = 'solid',
  tone = 'green',
  disabled,
  style,
  textColor,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  textColor?: string;
  variant?: 'solid' | 'outline' | 'ghost';
  tone?: 'green' | 'danger' | 'gold';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const color = tone === 'danger' ? C.danger : tone === 'gold' ? C.gold : C.green;
  const fg = textColor ?? (variant === 'solid' ? C.onGreen : color);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        s.btn,
        variant === 'solid' && { backgroundColor: color },
        variant === 'outline' && { borderWidth: 1.5, borderColor: color },
        { opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={[s.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboard,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboard?: KeyboardTypeOptions;
  multiline?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.faint}
        keyboardType={keyboard}
        multiline={multiline}
        style={[s.input, multiline && { height: 90, textAlignVertical: 'top', paddingTop: 12 }]}
      />
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.green, borderColor: C.green }]}>
      <Text style={[s.chipText, active && { color: C.onGreen }]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ label, tone = 'green' }: { label: string; tone?: 'green' | 'gold' | 'danger' | 'blue' | 'muted' }) {
  const map = {
    green: [C.greenSoft, C.green],
    gold: [C.goldSoft, C.gold],
    danger: [C.dangerSoft, C.danger],
    blue: [C.blueSoft, C.blue],
    muted: [C.surface2, C.muted],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <Text style={[s.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Empty({ icon, title, text, action }: { icon: IconName; title: string; text: string; action?: ReactNode }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Ionicons name={icon} size={26} color={C.green} />
      </View>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={[s.muted, { textAlign: 'center' }]}>{text}</Text>
      {action}
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>;
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: C.line },
  title: { color: C.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  section: { color: C.text, fontSize: 18, fontWeight: '700' },
  muted: { color: C.muted, fontSize: 14, lineHeight: 20 },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: 14, paddingHorizontal: 18 },
  btnText: { fontSize: 16, fontWeight: '700' },
  label: { color: C.muted, fontSize: 13, fontWeight: '600' },
  input: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.md, height: 48, paddingHorizontal: 14, color: C.text, fontSize: 16 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: C.surface },
  chipText: { color: C.text, fontSize: 13, fontWeight: '600' },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  empty: { alignItems: 'center', gap: 8, padding: 24 },
  emptyIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
});
