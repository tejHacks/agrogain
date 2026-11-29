import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button, Chip, Field, Muted } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { useMine } from '@/lib/hooks';
import { ALL_PERMS, PERM_LABEL, removeStaff, ROLES, saveStaff, type Perm } from '@/lib/store';

export default function StaffEdit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const staff = useMine('staff');
  const existing = staff.find((s) => s.id === id);
  const [name, setName] = useState(existing?.name ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [role, setRole] = useState(existing?.role ?? 'Sales attendant');
  const [perms, setPerms] = useState<Perm[]>(existing?.perms ?? ROLES['Sales attendant']);

  const pickRole = (r: string) => {
    setRole(r);
    setPerms(ROLES[r]);
  };
  const toggle = (p: Perm) => setPerms((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));

  const save = () => {
    if (!name.trim()) return Alert.alert('Name needed');
    saveStaff({ id: existing?.id, name: name.trim(), phone: phone.trim() || undefined, role, perms });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        <Field label="Full name" value={name} onChange={setName} placeholder="e.g. Aisha Bello" />
        <Field label="Phone (optional)" value={phone} onChange={setPhone} placeholder="080…" keyboard="phone-pad" />
        <Muted>Role</Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -6 }}>
          {Object.keys(ROLES).map((r) => (
            <Chip key={r} label={r} active={r === role} onPress={() => pickRole(r)} />
          ))}
        </View>
        <Muted>What can they do?</Muted>
        <View style={st.perms}>
          {ALL_PERMS.map((p, i) => (
            <View key={p} style={[st.perm, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
              <Text style={{ color: C.text, fontSize: 15, flex: 1 }}>{PERM_LABEL[p]}</Text>
              <Switch value={perms.includes(p)} onValueChange={() => toggle(p)} trackColor={{ true: C.green, false: C.surface2 }} thumbColor="#FFFFFF" />
            </View>
          ))}
        </View>
        <Button label={existing ? 'Save changes' : 'Add staff member'} icon="checkmark" onPress={save} />
        {existing && (
          <Button
            label="Remove staff member"
            variant="ghost"
            tone="danger"
            onPress={() =>
              Alert.alert(`Remove ${existing.name}?`, 'Their past sales stay in your records.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => { removeStaff(existing.id); router.back(); } },
              ])
            }
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 14, paddingBottom: 48 },
  perms: { backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.line, marginTop: -6 },
  perm: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10 },
});
