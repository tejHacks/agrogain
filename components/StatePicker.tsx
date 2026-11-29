import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C, R } from '@/constants/theme';
import { states } from '@/data/advisory';

export function StatePicker({ value, onChange, label = 'State' }: { value: string; onChange: (s: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const list = states.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <View style={{ gap: 6 }}>
      <Text style={st.label}>{label}</Text>
      <Pressable onPress={() => setOpen(true)} style={st.field}>
        <Ionicons name="location-outline" size={18} color={C.green} />
        <Text style={[st.value, !value && { color: C.faint }]}>{value || 'Choose a state'}</Text>
        <Ionicons name="chevron-down" size={18} color={C.muted} />
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
          <View style={st.head}>
            <Text style={st.title}>Choose a state</Text>
            <Pressable onPress={() => setOpen(false)} hitSlop={10}>
              <Text style={{ color: C.green, fontWeight: '700' }}>Close</Text>
            </Pressable>
          </View>
          <TextInput value={q} onChangeText={setQ} placeholder="Search" placeholderTextColor={C.faint} style={st.search} />
          <FlatList
            data={list}
            keyExtractor={(s) => s.name}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item.name);
                  setOpen(false);
                }}
                style={st.row}
              >
                <Text style={st.rowText}>{item.name}</Text>
                {item.name === value && <Ionicons name="checkmark" size={20} color={C.green} />}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  label: { color: C.muted, fontSize: 13, fontWeight: '600' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.md, height: 48, paddingHorizontal: 14 },
  value: { flex: 1, color: C.text, fontSize: 16 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { color: C.text, fontSize: 20, fontWeight: '700' },
  search: { marginHorizontal: 16, marginBottom: 8, backgroundColor: C.surface, borderRadius: R.md, height: 44, paddingHorizontal: 14, borderWidth: 1, borderColor: C.line, color: C.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  rowText: { color: C.text, fontSize: 16 },
});
