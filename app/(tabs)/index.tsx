import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Card, Chip, Muted, Row, Section, type IconName } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { change, dailyRevenue, inventoryValue, lowStock, periodRange, salesBetween, summarize, topProducts, type Period } from '@/lib/analytics';
import { naira, num, shortDate } from '@/lib/format';
import { useActiveBusiness, useActor, useMine } from '@/lib/hooks';
import { dayKey, toggleTask, useCan } from '@/lib/store';

const PERIODS: [Period, string][] = [
  ['today', 'Today'],
  ['7d', '7 days'],
  ['30d', '30 days'],
  ['all', 'All time'],
];

export default function Home() {
  const business = useActiveBusiness();
  const actor = useActor();
  const sales = useMine('sales');
  const products = useMine('products');
  const tasks = useMine('tasks');
  const canSee = useCan('analytics');
  const canSell = useCan('sales');
  const canFarm = useCan('farm');
  const canProducts = useCan('products');
  const [period, setPeriod] = useState<Period>('7d');

  const stats = useMemo(() => {
    const [from, to] = periodRange(period);
    const cur = summarize(salesBetween(sales, from, to));
    const span = to.getTime() - from.getTime();
    const prev = period === 'all' ? null : summarize(salesBetween(sales, new Date(from.getTime() - span), from));
    return { cur, prev };
  }, [sales, period]);
  const series = useMemo(() => dailyRevenue(sales, 7), [sales]);
  const top = useMemo(() => topProducts(sales, 4), [sales]);
  const low = useMemo(() => lowStock(products), [products]);
  const value = useMemo(() => inventoryValue(products), [products]);
  const today = dayKey();
  const todays = tasks.filter((t) => t.date <= today && !t.done).slice(0, 4);
  const maxDay = Math.max(1, ...series.map((d) => d.revenue));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Keyed by who is using the app: a role switch shrinks this page, and Android would keep the old scroll offset past its end. */}
      <ScrollView key={actor?.id ?? 'owner'} contentContainerStyle={st.page}>
        <Pressable onPress={() => router.push('/more')} style={st.header}>
          <View style={{ flex: 1 }}>
            <Muted>{business?.type} · {business?.state}</Muted>
            <Row>
              <Text style={st.bizName} numberOfLines={1}>{business?.name}</Text>
              <Ionicons name="chevron-down" size={18} color={C.muted} />
            </Row>
          </View>
          <Badge label={actor ? `Acting as ${actor.name.split(' ')[0]}` : 'Owner'} tone={actor ? 'gold' : 'green'} />
        </Pressable>

        <View style={st.actions}>
          {canSell && <Action icon="add-circle" label="New sale" onPress={() => router.push('/sale/new')} />}
          {canProducts && <Action icon="cube" label="Add product" onPress={() => router.push('/product/new')} />}
          {canFarm && <Action icon="scan" label="Crop doctor" onPress={() => router.push('/doctor')} />}
          {canFarm && <Action icon="map" label="Advisory" onPress={() => router.push('/advisory')} />}
        </View>

        {canSee ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {PERIODS.map(([p, label]) => (
                <Chip key={p} label={label} active={p === period} onPress={() => setPeriod(p)} />
              ))}
            </ScrollView>

            <View style={st.kpis}>
              <Kpi label="Revenue" value={naira(stats.cur.revenue, true)} delta={stats.prev ? change(stats.cur.revenue, stats.prev.revenue) : null} big />
              <Kpi label="Profit" value={naira(stats.cur.profit, true)} delta={stats.prev ? change(stats.cur.profit, stats.prev.profit) : null} />
              <Kpi label="Sales" value={num(stats.cur.count)} delta={stats.prev ? change(stats.cur.count, stats.prev.count) : null} />
            </View>

            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={st.cardTitle}>Last 7 days</Text>
                <Muted>{naira(series.reduce((t, d) => t + d.revenue, 0), true)}</Muted>
              </Row>
              <View style={st.chart}>
                {series.map((d, i) => (
                  <View key={i} style={st.barCol}>
                    <View style={[st.bar, { height: `${Math.max(3, (d.revenue / maxDay) * 100)}%` }, i === series.length - 1 && { backgroundColor: C.gold }]} />
                    <Text style={st.barLabel}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.date.getDay()]}</Text>
                  </View>
                ))}
              </View>
            </Card>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Card style={{ flex: 1 }}>
                <Muted>Stock value</Muted>
                <Text style={st.value}>{naira(value.atPrice, true)}</Text>
                <Muted style={{ fontSize: 12 }}>at selling price</Muted>
              </Card>
              <Card style={{ flex: 1 }}>
                <Muted>Margin</Muted>
                <Text style={st.value}>{Math.round(stats.cur.margin * 100)}%</Text>
                <Muted style={{ fontSize: 12 }}>{PERIODS.find((p) => p[0] === period)?.[1].toLowerCase()}</Muted>
              </Card>
            </View>

            {top.length > 0 && (
              <Card>
                <Text style={st.cardTitle}>Top products</Text>
                {top.map((p, i) => (
                  <Row key={p.id} style={st.listRow}>
                    <Text style={st.rank}>{i + 1}</Text>
                    <Text style={{ flex: 1, color: C.text }} numberOfLines={1}>{p.name}</Text>
                    <Muted>{num(p.units)} sold</Muted>
                    <Text style={st.amount}>{naira(p.revenue, true)}</Text>
                  </Row>
                ))}
              </Card>
            )}
          </>
        ) : (
          <Card style={{ backgroundColor: C.goldSoft, borderColor: C.goldSoft }}>
            <Muted>Revenue and analytics are hidden for your role. Ask the owner if you need access.</Muted>
          </Card>
        )}

        {low.length > 0 && (
          <Card style={{ borderColor: '#F2C9C4' }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Row>
                <Ionicons name="alert-circle" size={18} color={C.danger} />
                <Text style={st.cardTitle}>Running low</Text>
              </Row>
              <Badge label={`${low.length}`} tone="danger" />
            </Row>
            {low.slice(0, 4).map((p) => (
              <Pressable key={p.id} onPress={() => router.push(`/product/${p.id}`)}>
                <Row style={st.listRow}>
                  <Text style={{ flex: 1, color: C.text }}>{p.name}</Text>
                  <Text style={{ color: C.danger, fontWeight: '700' }}>
                    {num(p.qty)} {p.unit}
                  </Text>
                </Row>
              </Pressable>
            ))}
          </Card>
        )}

        {canFarm && (
          <>
            <Section right={<Text style={st.link} onPress={() => router.push('/farm')}>All tasks</Text>}>Today on the farm</Section>
            {todays.length === 0 ? (
              <Muted>Nothing due. Enjoy the day, or plan ahead in Farm.</Muted>
            ) : (
              todays.map((t) => (
                <Pressable key={t.id} onPress={() => toggleTask(t.id)} style={st.task}>
                  <Ionicons name="ellipse-outline" size={22} color={C.green} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.text, fontSize: 15 }}>{t.title}</Text>
                    {t.date < today && <Text style={{ color: C.danger, fontSize: 12 }}>Overdue · {shortDate(t.date)}</Text>}
                  </View>
                </Pressable>
              ))
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Action({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [st.action, pressed && { opacity: 0.8 }]}>
      <View style={st.actionIcon}>
        <Ionicons name={icon} size={22} color={C.green} />
      </View>
      <Text style={st.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function Kpi({ label, value, delta, big }: { label: string; value: string; delta: number | null; big?: boolean }) {
  const up = (delta ?? 0) >= 0;
  return (
    <View style={[st.kpi, big && { backgroundColor: C.green, borderColor: C.green }]}>
      <Text style={[st.kpiLabel, big && { color: '#CDE7D4' }]}>{label}</Text>
      <Text style={[st.kpiValue, big && { color: '#FFFFFF' }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {delta !== null && (
        <Text style={[st.delta, { color: big ? '#CDE7D4' : up ? C.green : C.danger }]}>
          {up ? '▲' : '▼'} {Math.abs(Math.round(delta * 100))}%
        </Text>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  bizName: { color: C.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.5, flexShrink: 1 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, alignItems: 'center', gap: 6, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: 12, borderWidth: 1, borderColor: C.line },
  actionIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { color: C.text, fontSize: 12, fontWeight: '600' },
  kpis: { flexDirection: 'row', gap: 10 },
  kpi: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: C.line },
  kpiLabel: { color: C.muted, fontSize: 12, fontWeight: '600' },
  kpiValue: { color: C.text, fontSize: 20, fontWeight: '800', marginTop: 4 },
  delta: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  chart: { flexDirection: 'row', height: 120, alignItems: 'flex-end', gap: 8, marginTop: 14 },
  barCol: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
  bar: { width: '100%', backgroundColor: C.green, borderRadius: 6 },
  barLabel: { color: C.faint, fontSize: 11 },
  value: { color: C.text, fontSize: 22, fontWeight: '800', marginTop: 4 },
  listRow: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, marginTop: 2 },
  rank: { color: C.gold, fontWeight: '800', width: 16 },
  amount: { color: C.text, fontWeight: '700', minWidth: 64, textAlign: 'right' },
  link: { color: C.green, fontWeight: '700' },
  task: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line },
});
