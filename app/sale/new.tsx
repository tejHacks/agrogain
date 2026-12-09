import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Empty, Field, Muted } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { naira, num } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { recordSale } from '@/lib/store';

export default function NewSale() {
  const products = useMine('products');
  /** What the seller typed per product, kept as text so decimals like "2.5" can be entered. */
  const [qtyText, setQtyText] = useState<Record<string, string>>({});
  const [customer, setCustomer] = useState('');
  const [q, setQ] = useState('');

  const list = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  const qtyOf = (id: string) => {
    const p = products.find((x) => x.id === id);
    const n = parseFloat(qtyText[id] ?? '') || 0;
    return p ? Math.max(0, Math.min(p.qty, n)) : 0;
  };
  const lines = Object.keys(qtyText)
    .map((id) => [id, qtyOf(id)] as const)
    .filter(([, n]) => n > 0);
  const total = lines.reduce((t, [id, n]) => t + n * (products.find((p) => p.id === id)?.price ?? 0), 0);

  const bump = (id: string, d: number) => {
    const p = products.find((x) => x.id === id)!;
    const next = Math.min(p.qty, Math.max(0, Math.round((qtyOf(id) + d) * 1000) / 1000));
    setQtyText((cur) => ({ ...cur, [id]: next ? String(next) : '' }));
  };

  const save = () => {
    try {
      recordSale(lines.map(([productId, n]) => ({ productId, qty: n })), customer);
      router.back();
    } catch (e) {
      Alert.alert('Could not record sale', e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <FlatList
          data={list}
          keyExtractor={(p) => p.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 8 }}
          ListHeaderComponent={
            <View style={st.search}>
              <Ionicons name="search" size={18} color={C.faint} />
              <TextInput value={q} onChangeText={setQ} placeholder="Find a product" placeholderTextColor={C.faint} style={{ flex: 1, color: C.text, fontSize: 15 }} />
            </View>
          }
          ListEmptyComponent={<Empty icon="cube-outline" title="No products" text="Add products in Stock before recording sales." />}
          renderItem={({ item: p }) => {
            const n = qtyOf(p.id);
            const out = p.qty <= 0;
            return (
              <View style={[st.row, n > 0 && { borderColor: C.green }]}>
                <View style={{ flex: 1 }}>
                  <Text style={st.name}>{p.name}</Text>
                  <Muted style={{ fontSize: 12 }}>
                    {naira(p.price)} / {p.unit} · {out ? 'out of stock' : `${num(p.qty)} left`}
                  </Muted>
                </View>
                <View style={st.stepper}>
                  <Pressable onPress={() => bump(p.id, -1)} disabled={n === 0} hitSlop={6} style={[st.stepBtn, n === 0 && { opacity: 0.3 }]}>
                    <Ionicons name="remove" size={18} color={C.green} />
                  </Pressable>
                  <TextInput
                    value={qtyText[p.id] ?? ''}
                    onChangeText={(t) => {
                      let v = t.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
                      if ((parseFloat(v) || 0) > p.qty) v = String(p.qty);
                      setQtyText((cur) => ({ ...cur, [p.id]: v }));
                    }}
                    placeholder="0"
                    placeholderTextColor={C.faint}
                    keyboardType="decimal-pad"
                    style={st.qty}
                  />
                  <Pressable onPress={() => bump(p.id, 1)} disabled={out || n >= p.qty} hitSlop={6} style={[st.stepBtn, (out || n >= p.qty) && { opacity: 0.3 }]}>
                    <Ionicons name="add" size={18} color={C.green} />
                  </Pressable>
                </View>
              </View>
            );
          }}
        />
        <View style={st.footer}>
          <Field label="Customer (optional)" value={customer} onChange={setCustomer} placeholder="e.g. Mama Tunde" />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Muted>{lines.length} item{lines.length === 1 ? '' : 's'}</Muted>
            <Text style={st.total}>{naira(total)}</Text>
          </View>
          <Button label="Record sale" icon="checkmark" disabled={!lines.length} onPress={save} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, borderRadius: R.md, paddingHorizontal: 12, height: 44, borderWidth: 1, borderColor: C.line, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1.5, borderColor: C.line },
  name: { color: C.text, fontSize: 15, fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' },
  qty: { width: 48, textAlign: 'center', color: C.text, fontSize: 16, fontWeight: '700' },
  footer: { padding: 16, gap: 12, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
  total: { color: C.text, fontSize: 26, fontWeight: '800' },
});
