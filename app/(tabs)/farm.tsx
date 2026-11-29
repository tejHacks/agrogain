import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Chip, Empty, Muted, Row, Section, Title, type IconName } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { shortDate } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { addTasks, dayKey, deleteTask, toggleTask, useCan, type Task } from '@/lib/store';

export default function Farm() {
  const tasks = useMine('tasks');
  const canFarm = useCan('farm');
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState(0);
  const [showDone, setShowDone] = useState(false);
  const today = dayKey();

  const groups = useMemo(() => {
    const open = tasks.filter((t) => !t.done).sort((a, b) => a.date.localeCompare(b.date));
    return {
      overdue: open.filter((t) => t.date < today),
      today: open.filter((t) => t.date === today),
      upcoming: open.filter((t) => t.date > today),
      done: tasks.filter((t) => t.done).sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [tasks, today]);

  const plans = useMemo(() => {
    const map = new Map<string, { label: string; kind: string; total: number; done: number; next?: Task }>();
    for (const t of tasks) {
      if (!t.group) continue;
      const g = map.get(t.group.id) ?? { label: t.group.label, kind: t.group.kind, total: 0, done: 0 };
      g.total++;
      if (t.done) g.done++;
      else if (!g.next || t.date < g.next.date) g.next = t;
      map.set(t.group.id, g);
    }
    return [...map.entries()].map(([id, g]) => ({ id, ...g })).filter((g) => g.done < g.total);
  }, [tasks]);

  if (!canFarm)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
        <Empty icon="lock-closed-outline" title="No farm access" text="Your role does not include farm tasks. Ask the owner." />
      </SafeAreaView>
    );

  const add = () => {
    if (!title.trim()) return;
    addTasks([{ title: title.trim(), date: dayKey(new Date(Date.now() + when * 86_400_000)) }]);
    setTitle('');
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        <Title>Farm</Title>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Tool icon="scan" title="Crop doctor" text="Snap a sick crop, get a treatment plan" onPress={() => router.push('/doctor')} tone={C.green} />
          <Tool icon="map" title="Crop advisory" text="When and how to plant in your state" onPress={() => router.push('/advisory')} tone={C.gold} />
        </View>

        {plans.length > 0 && (
          <>
            <Section>Active plans</Section>
            {plans.map((g) => (
              <View key={g.id} style={st.plan}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={st.planTitle} numberOfLines={1}>{g.label}</Text>
                  <Badge label={g.kind === 'treatment' ? 'TREATMENT' : 'ROADMAP'} tone={g.kind === 'treatment' ? 'danger' : 'gold'} />
                </Row>
                <View style={st.track}>
                  <View style={[st.fill, { width: `${(g.done / g.total) * 100}%` }]} />
                </View>
                <Muted style={{ fontSize: 12 }}>
                  {g.done} of {g.total} done{g.next ? ` · next: ${g.next.title} (${shortDate(g.next.date)})` : ''}
                </Muted>
              </View>
            ))}
          </>
        )}

        <View style={st.addBox}>
          <TextInput value={title} onChangeText={setTitle} placeholder="Add a task, e.g. Spray the tomatoes" placeholderTextColor={C.faint} style={st.input} onSubmitEditing={add} returnKeyType="done" />
          <Row style={{ flexWrap: 'wrap' }}>
            {[
              [0, 'Today'],
              [1, 'Tomorrow'],
              [7, 'Next week'],
            ].map(([d, l]) => (
              <Chip key={d} label={l as string} active={when === d} onPress={() => setWhen(d as number)} />
            ))}
            <View style={{ flex: 1 }} />
            <Pressable onPress={add} style={st.addBtn} accessibilityLabel="Add task">
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </Pressable>
          </Row>
        </View>

        <TaskGroup title="Overdue" tasks={groups.overdue} tone="danger" />
        <TaskGroup title="Today" tasks={groups.today} />
        <TaskGroup title="Coming up" tasks={groups.upcoming} />
        {!groups.overdue.length && !groups.today.length && !groups.upcoming.length && (
          <Empty icon="checkmark-done-outline" title="All clear" text="Add tasks above, or turn a crop treatment or planting roadmap into a schedule." />
        )}

        {groups.done.length > 0 && (
          <Pressable onPress={() => setShowDone(!showDone)}>
            <Text style={st.toggle}>{showDone ? 'Hide' : 'Show'} completed ({groups.done.length})</Text>
          </Pressable>
        )}
        {showDone && <TaskGroup title="" tasks={groups.done.slice(0, 30)} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Tool({ icon, title, text, onPress, tone }: { icon: IconName; title: string; text: string; onPress: () => void; tone: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [st.tool, pressed && { opacity: 0.85 }]}>
      <View style={[st.toolIcon, { backgroundColor: tone }]}>
        <Ionicons name={icon} size={22} color="#FFFFFF" />
      </View>
      <Text style={st.toolTitle}>{title}</Text>
      <Muted style={{ fontSize: 12 }}>{text}</Muted>
    </Pressable>
  );
}

function TaskGroup({ title, tasks, tone }: { title: string; tasks: Task[]; tone?: 'danger' }) {
  if (!tasks.length) return null;
  return (
    <View style={{ gap: 8 }}>
      {title ? (
        <Row>
          <Text style={[st.groupTitle, tone === 'danger' && { color: C.danger }]}>{title}</Text>
          <Badge label={String(tasks.length)} tone={tone === 'danger' ? 'danger' : 'muted'} />
        </Row>
      ) : null}
      {tasks.map((t) => (
        <Pressable
          key={t.id}
          onPress={() => toggleTask(t.id)}
          onLongPress={() =>
            Alert.alert('Delete task?', t.title, [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => deleteTask(t.id) },
            ])
          }
          style={st.task}
        >
          <Ionicons name={t.done ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={C.green} />
          <View style={{ flex: 1 }}>
            <Text style={[st.taskTitle, t.done && { color: C.faint, textDecorationLine: 'line-through' }]}>{t.title}</Text>
            <Muted style={{ fontSize: 12 }}>
              {shortDate(t.date)}
              {t.group ? ` · ${t.group.label}` : ''}
            </Muted>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 14, paddingBottom: 48 },
  tool: { flex: 1, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, gap: 6, borderWidth: 1, borderColor: C.line },
  toolIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  toolTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  plan: { backgroundColor: C.surface, borderRadius: R.md, padding: 14, gap: 8, borderWidth: 1, borderColor: C.line },
  planTitle: { color: C.text, fontSize: 15, fontWeight: '700', flex: 1 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.surface2, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: C.green },
  addBox: { backgroundColor: C.surface, borderRadius: R.lg, padding: 12, gap: 10, borderWidth: 1, borderColor: C.line },
  input: { color: C.text, fontSize: 15, paddingVertical: 6 },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  groupTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  task: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
  taskTitle: { color: C.text, fontSize: 15 },
  toggle: { color: C.green, fontWeight: '700', textAlign: 'center', paddingVertical: 8 },
});
