import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Chip, Field, Muted, Row, Section } from '@/components/ui';
import { C } from '@/constants/theme';
import { naira, num, parseNum, shortDate, time } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { adjustStock, deleteProduct, saveProduct, useCan } from '@/lib/store';

const CATEGORIES = ['Grains', 'Tubers', 'Vegetables', 'Fruits', 'Poultry', 'Livestock', 'Processed', 'Inputs'];
const UNITS = ['bag (50 kg)', 'kg', 'crate', 'basket', 'tuber', 'bunch', 'litre', 'piece'];

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const products = useMine('products');
  const movements = useMine('movements');
  const existing = products.find((p) => p.id === id);
  const isNew = id === 'new' || !existing;
  const canEdit = useCan('products');
  const canStock = useCan('inventory');
  const canSeeMoney = useCan('analytics');
  const [editing, setEditing] = useState(isNew);

  if (editing) return <ProductForm id={isNew ? undefined : id} onDone={() => (isNew ? router.back() : setEditing(false))} />;
  // Just deleted: the screen is on its way out.
  if (!existing) return null;
  const p = existing;
  const history = movements.filter((m) => m.productId === p.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 15);
  const low = p.qty <= p.reorder;

  return (
    <ScrollView contentContainerStyle={st.page}>
      <Stack.Screen options={{ title: p.name }} />
      <Card style={{ gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Badge label={p.category.toUpperCase()} tone="muted" />
          {low && <Badge label="LOW STOCK" tone="danger" />}
        </Row>
        <Text style={st.qty}>
          {num(p.qty)} <Text style={st.unit}>{p.unit}</Text>
        </Text>
        <Muted>Reorder when it reaches {num(p.reorder)}</Muted>
        <Row style={{ marginTop: 10, gap: 24 }}>
          <View>
            <Muted>Selling price</Muted>
            <Text style={st.money}>{naira(p.price)}</Text>
          </View>
          {canSeeMoney && (
            <View>
              <Muted>Cost price</Muted>
              <Text style={st.money}>{naira(p.cost)}</Text>
            </View>
          )}
          {canSeeMoney && p.price > 0 && (
            <View>
              <Muted>Margin</Muted>
              <Text style={[st.money, { color: C.green }]}>{Math.round(((p.price - p.cost) / p.price) * 100)}%</Text>
            </View>
          )}
        </Row>
      </Card>

      {canStock && <StockPanel productId={p.id} unit={p.unit} />}

      <Section>Stock history</Section>
      {history.length === 0 && <Muted>No movements yet.</Muted>}
      {history.map((m) => (
        <Row key={m.id} style={st.move}>
          <Badge label={m.type.toUpperCase()} tone={m.type === 'sale' ? 'blue' : m.type === 'restock' ? 'green' : 'gold'} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text }}>{m.note ?? (m.type === 'sale' ? 'Sold' : m.type === 'restock' ? 'Restocked' : 'Adjusted')}</Text>
            <Muted style={{ fontSize: 12 }}>
              {shortDate(m.at)} · {time(m.at)}
            </Muted>
          </View>
          <Text style={{ fontWeight: '800', color: m.qty < 0 ? C.danger : C.green }}>
            {m.qty > 0 ? '+' : ''}
            {num(m.qty)}
          </Text>
        </Row>
      ))}

      {canEdit && (
        <View style={{ gap: 10, marginTop: 12 }}>
          <Button label="Edit product" icon="create-outline" variant="outline" onPress={() => setEditing(true)} />
          <Button
            label="Delete product"
            variant="ghost"
            tone="danger"
            onPress={() =>
              Alert.alert('Delete product?', `${p.name} will be removed. Past sales stay in your records.`, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => { deleteProduct(p.id); router.back(); } },
              ])
            }
          />
        </View>
      )}
    </ScrollView>
  );
}

function StockPanel({ productId, unit }: { productId: string; unit: string }) {
  const [qty, setQty] = useState('');
  const [mode, setMode] = useState<'restock' | 'remove'>('restock');
  const apply = () => {
    const n = parseNum(qty);
    if (!n || n <= 0) return Alert.alert('Quantity', 'Enter how many to add or remove.');
    adjustStock(productId, mode === 'restock' ? n : -n, mode === 'restock' ? 'restock' : 'adjust', mode === 'remove' ? 'Removed (damaged, used or lost)' : undefined);
    setQty('');
  };
  return (
    <Card style={{ gap: 12 }}>
      <Row>
        <Chip label="Restock" active={mode === 'restock'} onPress={() => setMode('restock')} />
        <Chip label="Remove" active={mode === 'remove'} onPress={() => setMode('remove')} />
      </Row>
      <Row>
        <View style={{ flex: 1 }}>
          <Field label={`Quantity (${unit})`} value={qty} onChange={setQty} keyboard="decimal-pad" placeholder="0" />
        </View>
        <Button label={mode === 'restock' ? 'Add' : 'Remove'} tone={mode === 'restock' ? 'green' : 'danger'} onPress={apply} style={{ marginTop: 22, minWidth: 100 }} />
      </Row>
    </Card>
  );
}

function ProductForm({ id, onDone }: { id?: string; onDone: () => void }) {
  const products = useMine('products');
  const p = products.find((x) => x.id === id);
  const [name, setName] = useState(p?.name ?? '');
  const [category, setCategory] = useState(p?.category ?? 'Grains');
  const [unit, setUnit] = useState(p?.unit ?? 'bag (50 kg)');
  const [price, setPrice] = useState(p ? String(p.price) : '');
  const [cost, setCost] = useState(p ? String(p.cost) : '');
  const [qty, setQty] = useState('');
  const [reorder, setReorder] = useState(p ? String(p.reorder) : '5');

  const save = () => {
    const nPrice = parseNum(price);
    const nCost = cost.trim() ? parseNum(cost) : 0;
    const nQty = qty.trim() ? parseNum(qty) : 0;
    const nReorder = parseNum(reorder || '0');
    if (!name.trim()) return Alert.alert('Name needed');
    if (!(nPrice >= 0) || !price.trim()) return Alert.alert('Selling price', 'Enter a selling price in naira.');
    if ([nCost, nQty, nReorder].some((n) => Number.isNaN(n) || n < 0)) return Alert.alert('Check the numbers', 'Use digits only, like 12500.');
    saveProduct({ id, name: name.trim(), category, unit, price: nPrice, cost: nCost, qty: id ? p!.qty : nQty, reorder: nReorder });
    onDone();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Stack.Screen options={{ title: id ? 'Edit product' : 'New product' }} />
      <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        <Field label="Product name" value={name} onChange={setName} placeholder="e.g. Yellow maize" />
        <Muted>Category</Muted>
        <View style={st.wrap}>
          {CATEGORIES.map((c) => (
            <Chip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />
          ))}
        </View>
        <Muted>Sold by</Muted>
        <View style={st.wrap}>
          {UNITS.map((u) => (
            <Chip key={u} label={u} active={u === unit} onPress={() => setUnit(u)} />
          ))}
        </View>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label="Selling price (₦)" value={price} onChange={setPrice} keyboard="numeric" placeholder="0" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Cost price (₦)" value={cost} onChange={setCost} keyboard="numeric" placeholder="0" />
          </View>
        </Row>
        <Row>
          {!id && (
            <View style={{ flex: 1 }}>
              <Field label="Opening stock" value={qty} onChange={setQty} keyboard="decimal-pad" placeholder="0" />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Field label="Reorder level" value={reorder} onChange={setReorder} keyboard="decimal-pad" />
          </View>
        </Row>
        <Button label={id ? 'Save changes' : 'Add product'} icon="checkmark" onPress={save} style={{ marginTop: 8 }} />
        {id && <Button label="Cancel" variant="ghost" onPress={onDone} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 14, paddingBottom: 48 },
  qty: { color: C.text, fontSize: 40, fontWeight: '800', letterSpacing: -1 },
  unit: { color: C.muted, fontSize: 18, fontWeight: '600' },
  money: { color: C.text, fontSize: 17, fontWeight: '700', marginTop: 2 },
  move: { backgroundColor: C.surface, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.line },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -6 },
});
