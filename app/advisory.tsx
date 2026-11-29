import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StatePicker } from '@/components/StatePicker';
import { Badge, Button, Card, Chip, Muted, Row, Section } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { buildRoadmap, getGuide, guides, suggestPlantDate, zoneOf, zones } from '@/data/advisory';
import { longDate, shortDate } from '@/lib/format';
import { useActiveBusiness, useMine } from '@/lib/hooks';
import { addTasks, dayKey } from '@/lib/store';

const WEEK = 7 * 86_400_000;

export default function Advisory() {
  const business = useActiveBusiness();
  const tasks = useMine('tasks');
  const [guideId, setGuideId] = useState('maize');
  const [state, setState] = useState(business?.state ?? 'Oyo');
  const [date, setDate] = useState(() => suggestPlantDate('maize', business?.state ?? 'Oyo'));
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const guide = getGuide(guideId);
  const zone = zones[zoneOf(state)];
  const road = useMemo(() => buildRoadmap(guideId, state, date), [guideId, state, date]);
  const groupId = `rm-${guideId}-${state}-${dayKey(date)}`;
  const planned = addedKey === groupId || tasks.some((t) => t.group?.id === groupId);
  const today = dayKey();

  const choose = (id: string, st = state) => {
    setGuideId(id);
    setDate(suggestPlantDate(id, st));
  };

  const addRoadmap = () => {
    addTasks(
      road.steps
        .filter((s) => dayKey(s.date) >= today)
        .map((s) => ({ title: s.title, date: dayKey(s.date), group: { id: groupId, label: `${guide.name} roadmap (${state})`, kind: 'roadmap' as const } })),
    );
    setAddedKey(groupId);
  };

  return (
    <ScrollView contentContainerStyle={st.page}>
      <Muted>Crop</Muted>
      <View style={st.wrap}>
        {guides.map((g) => (
          <Chip key={g.id} label={g.name} active={g.id === guideId} onPress={() => choose(g.id)} />
        ))}
      </View>
      <StatePicker value={state} onChange={(s) => { setState(s); setDate(suggestPlantDate(guideId, s)); }} label="Farm location" />

      <Card style={{ gap: 6, backgroundColor: C.blueSoft, borderColor: C.blueSoft }}>
        <Row>
          <Ionicons name="rainy" size={20} color={C.blue} />
          <Text style={[st.cardTitle, { color: C.blue }]}>{zone.name}</Text>
        </Row>
        <Text style={st.body}>Rains: {zone.rains}</Text>
        <Text style={st.body}>Typical rainfall: {zone.rainfall}</Text>
        <Muted>{zone.note}</Muted>
      </Card>

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={st.cardTitle}>Best planting months</Text>
          {road.suitable ? <Badge label={road.inWindow ? 'GOOD TIME' : 'OUTSIDE WINDOW'} tone={road.inWindow ? 'green' : 'gold'} /> : <Badge label="NOT ADVISED" tone="danger" />}
        </Row>
        <Text style={st.body}>{road.windowText}</Text>
        <Muted>Spacing: {guide.spacing}</Muted>
        <Muted>Planting date</Muted>
        <Row>
          <Pressable onPress={() => setDate(new Date(date.getTime() - WEEK))} style={st.step} accessibilityLabel="One week earlier">
            <Ionicons name="chevron-back" size={18} color={C.green} />
          </Pressable>
          <Text style={st.date}>{longDate(date)}</Text>
          <Pressable onPress={() => setDate(new Date(date.getTime() + WEEK))} style={st.step} accessibilityLabel="One week later">
            <Ionicons name="chevron-forward" size={18} color={C.green} />
          </Pressable>
          <View style={{ flex: 1 }} />
          <Text style={st.link} onPress={() => setDate(suggestPlantDate(guideId, state))}>
            Suggested
          </Text>
        </Row>
        {!road.suitable && <Muted>{guide.name} is not a good fit for this zone. Choose another crop or check with your ADP office about irrigation.</Muted>}
      </Card>

      <Section right={<Muted>Harvest ≈ {shortDate(road.harvest)}</Muted>}>Your roadmap</Section>
      <View>
        {road.steps.map((s, i) => {
          const past = dayKey(s.date) < today;
          return (
            <View key={i} style={st.stepRow}>
              <View style={st.rail}>
                <View style={[st.dot, past && { backgroundColor: C.faint }]} />
                {i < road.steps.length - 1 && <View style={st.line} />}
              </View>
              <View style={{ flex: 1, paddingBottom: 18 }}>
                <Text style={[st.stepDate, past && { color: C.faint }]}>{shortDate(s.date)}</Text>
                <Text style={st.stepTitle}>{s.title}</Text>
                <Muted>{s.detail}</Muted>
              </View>
            </View>
          );
        })}
      </View>

      {planned ? (
        <Button label="View in Farm tasks" icon="checkmark-done" variant="outline" onPress={() => router.navigate('/farm')} />
      ) : (
        <Button label="Add roadmap to my tasks" icon="calendar" onPress={addRoadmap} disabled={!road.suitable} />
      )}
      <Muted style={{ fontSize: 12 }}>
        Rainfall figures are long-term averages, not a forecast. Plant once the rains are steady, and follow NiMet&apos;s seasonal outlook for your state.
      </Muted>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 48 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  body: { color: C.text, fontSize: 15, lineHeight: 21 },
  step: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  date: { color: C.text, fontSize: 16, fontWeight: '700' },
  link: { color: C.green, fontWeight: '700' },
  stepRow: { flexDirection: 'row', gap: 12 },
  rail: { width: 16, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: C.green, marginTop: 3 },
  line: { flex: 1, width: 2, backgroundColor: C.line, marginTop: 2 },
  stepDate: { color: C.gold, fontWeight: '800', fontSize: 12, letterSpacing: 0.5 },
  stepTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginTop: 2, marginBottom: 2 },
});
