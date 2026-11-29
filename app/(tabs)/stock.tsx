import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, Button, Chip, Empty, Muted, Title } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { inventoryValue } from '@/lib/analytics';
import { naira, num } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { useCan } from '@/lib/store';

export default function Stock() {
  const products = useMine('products');
  const canAdd = useCan('products');
  const canSeeMoney = useCan('analytics');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [lowOnly, setLowOnly] = useState(false);

  const cats = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const list = products
    .filter((p) => (!cat || p.category === cat) && (!lowOnly || p.qty <= p.reorder) && p.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  const value = inventoryValue(products);
  const lowCount = products.filter((p) => p.qty <= p.reorder).length;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: C.bg }}>
      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 100 }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <Title>Stock</Title>
            <View style={st.summary}>
              <View style={{ flex: 1 }}>
                <Muted>Products</Muted>
                <Text style={st.sumValue}>{products.length}</Text>
              </View>
              {canSeeMoney && (
                <View style={{ flex: 1.4 }}>
                  <Muted>Value (cost)</Muted>
                  <Text style={st.sumValue}>{naira(value.atCost, true)}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Muted>Low</Muted>
                <Text style={[st.sumValue, lowCount > 0 && { color: C.danger }]}>{lowCount}</Text>
              </View>
            </View>
            <View style={st.search}>
              <Ionicons name="search" size={18} color={C.faint} />
              <TextInput value={q} onChangeText={setQ} placeholder="Search products" placeholderTextColor={C.faint} style={{ flex: 1, color: C.text, fontSize: 15 }} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip label="All" active={!cat && !lowOnly} onPress={() => { setCat(null); setLowOnly(false); }} />
              <Chip label="Low stock" active={lowOnly} onPress={() => setLowOnly(!lowOnly)} />
              {cats.map((c) => (
                <Chip key={c} label={c} active={cat === c} onPress={() => setCat(cat === c ? null : c)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Empty
            icon="cube-outline"
            title={products.length ? 'No matches' : 'No products yet'}
            text={products.length ? 'Try another search or filter.' : 'Add what you grow or sell: maize, eggs, fish, fertiliser…'}
          />
        }
        renderItem={({ item: p }) => {
          const low = p.qty <= p.reorder;
          return (
            <Pressable onPress={() => router.push(`/product/${p.id}`)} style={st.row}>
              <View style={[st.dot, { backgroundColor: low ? C.dangerSoft : C.greenSoft }]}>
                <Text style={{ color: low ? C.danger : C.green, fontWeight: '800' }}>{p.name[0]?.toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.name} numberOfLines={1}>{p.name}</Text>
                <Muted style={{ fontSize: 12 }}>
                  {p.category} · {naira(p.price)} / {p.unit}
                </Muted>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={[st.qty, low && { color: C.danger }]}>{num(p.qty)}</Text>
                {low ? <Badge label="LOW" tone="danger" /> : <Muted style={{ fontSize: 11 }}>{p.unit}</Muted>}
              </View>
            </Pressable>
          );
        }}
      />
      {canAdd && (
        <View style={st.fab}>
          <Button label="Add product" icon="add" onPress={() => router.push('/product/new')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  summary: { flexDirection: 'row', backgroundColor: C.surface, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line },
  sumValue: { color: C.text, fontSize: 20, fontWeight: '800', marginTop: 2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, borderRadius: R.md, paddingHorizontal: 12, height: 44, borderWidth: 1, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: C.line },
  dot: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  name: { color: C.text, fontSize: 15, fontWeight: '600' },
  qty: { color: C.text, fontSize: 18, fontWeight: '800' },
  fab: { position: 'absolute', left: 16, right: 16, bottom: 16 },
});
