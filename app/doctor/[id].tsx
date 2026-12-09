import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Muted, Row, Section } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { crops, getDisease, matchDiseases, type CropId } from '@/data/diseases';
import { longDate, shortDate } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { addTasks, dayKey } from '@/lib/store';

export default function DiagnosisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const diagnoses = useMine('diagnoses');
  const tasks = useMine('tasks');
  const d = diagnoses.find((x) => x.id === id);
  const [added, setAdded] = useState(false);
  const [today] = useState(() => Date.now());
  if (!d) return <Muted style={{ padding: 20 }}>This check was not found.</Muted>;

  const crop = crops.find((c) => c.id === d.crop)!;
  const disease = d.diseaseId ? getDisease(d.diseaseId) : null;
  const others = matchDiseases(d.crop as CropId, d.symptoms).filter((m) => m.disease.id !== d.diseaseId).slice(0, 2);
  const alreadyPlanned = added || tasks.some((t) => t.group?.id === `dx-${d.id}`);
  const conf = Math.round(d.confidence * 100);

  const addPlan = () => {
    if (!disease) return;
    const start = new Date();
    addTasks(
      disease.plan.map((p) => ({
        title: p.task,
        date: dayKey(new Date(start.getTime() + p.day * 86_400_000)),
        group: { id: `dx-${d.id}`, label: `${disease.name} (${crop.name})`, kind: 'treatment' as const },
      })),
    );
    setAdded(true);
  };

  return (
    <ScrollView contentContainerStyle={st.page}>
      <Stack.Screen options={{ title: crop.name }} />
      {d.photoUri && <Image source={{ uri: d.photoUri }} style={st.photo} contentFit="cover" />}

      {disease ? (
        <>
          <Card style={{ gap: 8 }}>
            <Row style={{ flexWrap: 'wrap' }}>
              <Badge label={disease.kind.toUpperCase()} tone={disease.kind === 'pest' ? 'gold' : disease.kind === 'virus' ? 'blue' : 'danger'} />
              <Badge label={`${conf}% SYMPTOM MATCH`} tone={conf >= 67 ? 'green' : 'muted'} />
              {disease.severity === 'high' && <Badge label="ACT FAST" tone="danger" />}
            </Row>
            <Text style={st.name}>{disease.name}</Text>
            <Muted>{disease.cause}</Muted>
            <Muted style={{ fontSize: 12 }}>Checked {longDate(d.at)}</Muted>
          </Card>

          <Section>What to do</Section>
          <Card style={{ gap: 10 }}>
            {disease.treatment.map((t, i) => (
              <Row key={i} style={{ alignItems: 'flex-start' }}>
                <Text style={st.num}>{i + 1}</Text>
                <Text style={st.body}>{t}</Text>
              </Row>
            ))}
          </Card>

          <Section>Treatment plan</Section>
          <Card style={{ gap: 2 }}>
            {disease.plan.map((p, i) => (
              <Row key={i} style={st.planRow}>
                <Text style={st.day}>{p.day === 0 ? 'Today' : `Day ${p.day}`}</Text>
                <Text style={[st.body, { flex: 1 }]}>{p.task}</Text>
                <Muted style={{ fontSize: 12 }}>{shortDate(new Date(today + p.day * 86_400_000))}</Muted>
              </Row>
            ))}
          </Card>
          {alreadyPlanned ? (
            <Button label="View in Farm tasks" icon="checkmark-done" variant="outline" onPress={() => router.navigate('/farm')} />
          ) : (
            <Button label="Add plan to my daily tasks" icon="calendar" onPress={addPlan} />
          )}

          <Section>Prevent it next season</Section>
          <Card style={{ gap: 8 }}>
            {disease.prevention.map((p, i) => (
              <Row key={i} style={{ alignItems: 'flex-start' }}>
                <Ionicons name="shield-checkmark" size={16} color={C.green} style={{ marginTop: 2 }} />
                <Text style={st.body}>{p}</Text>
              </Row>
            ))}
          </Card>

          {others.length > 0 && (
            <>
              <Section>It could also be</Section>
              {others.map((m) => (
                <Card key={m.disease.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 }}>
                  <Text style={[st.body, { flex: 1, fontWeight: '600' }]}>{m.disease.name}</Text>
                  <Badge label={`${Math.round(m.confidence * 100)}%`} tone="muted" />
                </Card>
              ))}
            </>
          )}
        </>
      ) : (
        <Card style={{ gap: 8 }}>
          <Text style={st.name}>No clear match</Text>
          <Muted>
            The symptoms you ticked do not match a disease in AgroGain&apos;s library for {crop.name.toLowerCase()}. Try ticking other symptoms, or show the photo to
            your state ADP extension officer.
          </Muted>
        </Card>
      )}

      <View style={st.note}>
        <Ionicons name="information-circle" size={18} color={C.gold} />
        <Text style={st.noteText}>
          This is guidance, not a lab test. Read every product label, wear gloves and a mask when spraying, and confirm with an extension officer before treating
          a large farm.
        </Text>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 48 },
  photo: { width: '100%', height: 220, borderRadius: R.lg },
  name: { color: C.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  num: { color: C.green, fontWeight: '800', width: 16 },
  body: { color: C.text, fontSize: 15, lineHeight: 21, flex: 1 },
  planRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line, alignItems: 'flex-start' },
  day: { color: C.gold, fontWeight: '800', width: 58 },
  note: { flexDirection: 'row', gap: 10, backgroundColor: C.goldSoft, borderRadius: R.md, padding: 12 },
  noteText: { color: C.text, fontSize: 13, lineHeight: 19, flex: 1 },
});
