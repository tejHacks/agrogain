import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Chip, Empty, Muted, Row, Title } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { periodRange, salesBetween, summarize, type Period } from '@/lib/analytics';
import { longDate, naira, num, time } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { useCan, useStore } from '@/lib/store';

export default function Sales() {
  const sales = useMine('sales');
  const staff = useStore((s) => s.staff);
  const canSell = useCan('sales');
  const canSeeMoney = useCan('analytics');
  const [period, setPeriod] = useState<Period>('7d');

  const list = useMemo(() => {
    const [from, to] = periodRange(period);
    return salesBetween(sales, from, to).sort((a, b) => b.at.localeCompare(a.at));
  }, [sales, period]);
  const sum = summarize(list);
  const sections = useMemo(() => {
    const map = new Map<string, typeof list>();
    for (const s of list) {
      const k = longDate(s.at);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return [...map.entries()].map(([title, data]) => ({ title, data, total: data.reduce((t, s) => t + s.total, 0) }));
  }, [list]);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <SectionList
        sections={sections}
        keyExtractor={(s) => s.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 100 }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 8 }}>
            <Title>Sales</Title>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(['today', '7d', '30d', 'all'] as Period[]).map((p) => (
                <Chip key={p} label={{ today: 'Today', '7d': '7 days', '30d': '30 days', all: 'All' }[p]} active={p === period} onPress={() => setPeriod(p)} />
              ))}
            </ScrollView>
            <View style={st.summary}>
              <View style={{ flex: 1.4 }}>
                <Muted>Revenue</Muted>
                <Text style={st.big}>{naira(sum.revenue)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Muted>Sales</Muted>
                <Text style={st.big}>{sum.count}</Text>
              </View>
              {canSeeMoney && (
                <View style={{ flex: 1.2 }}>
                  <Muted>Profit</Muted>
                  <Text style={[st.big, { color: sum.profit >= 0 ? C.green : C.danger }]}>{naira(sum.profit, true)}</Text>
                </View>
              )}
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Row style={{ justifyContent: 'space-between', marginTop: 10, marginBottom: 4 }}>
            <Text style={st.day}>{section.title}</Text>
            <Muted>{naira(section.total)}</Muted>
          </Row>
        )}
        renderItem={({ item: s }) => {
          const by = staff.find((x) => x.id === s.by)?.name;
          return (
            <View style={st.row}>
              <View style={{ flex: 1 }}>
                <Text style={st.items} numberOfLines={2}>
                  {s.items.map((i) => `${num(i.qty)} × ${i.name}`).join(', ')}
                </Text>
                <Muted style={{ fontSize: 12 }}>
                  {time(s.at)}
                  {s.customer ? ` · ${s.customer}` : ''}
                  {by ? ` · by ${by}` : ''}
                </Muted>
              </View>
              <Text style={st.total}>{naira(s.total)}</Text>
            </View>
          );
        }}
        ListEmptyComponent={<Empty icon="receipt-outline" title="No sales in this period" text="Record a sale and it shows up here, and your stock goes down by itself." />}
      />
      {canSell && (
        <View style={st.fab}>
          <Button label="Record a sale" icon="add" onPress={() => router.push('/sale/new')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  summary: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line },
  big: { color: C.text, fontSize: 19, fontWeight: '800', marginTop: 2 },
  day: { color: C.text, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: C.line },
  items: { color: C.text, fontSize: 14, fontWeight: '600' },
  total: { color: C.text, fontWeight: '800', fontSize: 15 },
  fab: { position: 'absolute', left: 16, right: 16, bottom: 16 },
});
