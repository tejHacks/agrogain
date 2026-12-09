import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, Muted, Section, Title, type IconName } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { useActor, useMine } from '@/lib/hooks';
import { actAs, switchBusiness, useCan, useStore } from '@/lib/store';

export default function More() {
  const businesses = useStore((s) => s.businesses);
  const activeId = useStore((s) => s.activeBusinessId);
  const staff = useMine('staff');
  const actor = useActor();
  const canStaff = useCan('staff');
  const canFarm = useCan('farm');

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={st.page}>
        <Title>More</Title>

        <Section right={!actor && <Text style={st.link} onPress={() => router.push('/business/new')}>+ Add</Text>}>Your businesses</Section>
        {businesses.map((b) => {
          const active = b.id === activeId;
          return (
            <Pressable
              key={b.id}
              disabled={active || !!actor}
              onPress={() => switchBusiness(b.id)}
              style={[st.biz, active && { borderColor: C.green, backgroundColor: C.greenSoft }]}
            >
              <View style={[st.bizIcon, active && { backgroundColor: C.green }]}>
                <Ionicons name="leaf" size={18} color={active ? '#FFFFFF' : C.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.bizName}>{b.name}</Text>
                <Muted style={{ fontSize: 12 }}>
                  {b.type} · {b.state}
                </Muted>
              </View>
              {active ? <Badge label="ACTIVE" tone="green" /> : <Text style={st.link}>{actor ? '' : 'Switch'}</Text>}
            </Pressable>
          );
        })}

        <Section>Who is using this phone?</Section>
        <Card style={{ gap: 4, padding: 8 }}>
          <Person name="You (owner)" role="Full access" active={!actor} onPress={() => actAs(null)} />
          {staff.map((s) => (
            <Person
              key={s.id}
              name={s.name}
              role={s.role}
              active={actor?.id === s.id}
              onPress={() =>
                Alert.alert(`Hand the phone to ${s.name}?`, `The app will only show what a ${s.role.toLowerCase()} is allowed to do. Switch back here any time.`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Switch', onPress: () => actAs(s.id) },
                ])
              }
            />
          ))}
        </Card>
        <Muted style={{ fontSize: 12 }}>Sales and stock changes are recorded under the person using the app.</Muted>

        {canStaff && <Link icon="people" label="Manage staff and permissions" onPress={() => router.push('/staff')} />}
        <Link icon="map" label="Crop advisory" onPress={() => router.push('/advisory')} />
        {canFarm && <Link icon="scan" label="Crop doctor" onPress={() => router.push('/doctor')} />}

        <Card style={{ backgroundColor: C.surface2, borderColor: C.surface2, gap: 6 }}>
          <Text style={{ color: C.text, fontWeight: '700' }}>Your data</Text>
          <Muted>Everything is saved on this phone and works without internet. Cloud backup and sync across staff phones are planned for a future version.</Muted>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Person({ name, role, active, onPress }: { name: string; role: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={active} style={[st.person, active && { backgroundColor: C.greenSoft }]}>
      <View style={st.avatar}>
        <Text style={{ color: C.green, fontWeight: '800' }}>{name[0]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.text, fontWeight: '600' }}>{name}</Text>
        <Muted style={{ fontSize: 12 }}>{role}</Muted>
      </View>
      {active && <Ionicons name="checkmark-circle" size={22} color={C.green} />}
    </Pressable>
  );
}

function Link({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={st.linkRow}>
      <Ionicons name={icon} size={20} color={C.green} />
      <Text style={{ color: C.text, fontSize: 15, flex: 1 }}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.faint} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 48 },
  link: { color: C.green, fontWeight: '700' },
  biz: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1.5, borderColor: C.line },
  bizIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  bizName: { color: C.text, fontSize: 15, fontWeight: '700' },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
});
