import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Empty, Muted, Row } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { useMine } from '@/lib/hooks';
import { PERM_LABEL } from '@/lib/store';

export default function StaffList() {
  const staff = useMine('staff');
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 48 }}>
      {staff.length === 0 && <Empty icon="people-outline" title="No staff yet" text="Add your workers and choose exactly what each one can see and do." />}
      {staff.map((s) => (
        <Pressable key={s.id} onPress={() => router.push(`/staff/${s.id}`)} style={st.row}>
          <View style={st.avatar}>
            <Text style={{ color: C.green, fontWeight: '800', fontSize: 16 }}>{s.name[0]}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={st.name}>{s.name}</Text>
              <Badge label={s.role.toUpperCase()} tone="green" />
            </Row>
            <Muted style={{ fontSize: 12 }}>{s.perms.map((p) => PERM_LABEL[p]).join(' · ') || 'No access'}</Muted>
          </View>
        </Pressable>
      ))}
      <Button label="Add staff member" icon="person-add" onPress={() => router.push('/staff/new')} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  name: { color: C.text, fontSize: 16, fontWeight: '700' },
});
