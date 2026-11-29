import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { StatePicker } from '@/components/StatePicker';
import { Button, Chip, Field, Muted } from '@/components/ui';
import { addBusiness } from '@/lib/store';

const TYPES = ['Crop farm', 'Poultry', 'Fish farm', 'Livestock', 'Mixed farm', 'Agro-dealer', 'Processing', 'Produce trader'];

export default function NewBusiness() {
  const [name, setName] = useState('');
  const [type, setType] = useState('Crop farm');
  const [state, setState] = useState('');

  const save = () => {
    if (!name.trim()) return Alert.alert('Name needed', 'Give your business a name.');
    if (!state) return Alert.alert('State needed', 'Choose the state where the business is. It powers your crop advice.');
    addBusiness({ name: name.trim(), type, state });
    router.dismissAll();
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }} keyboardShouldPersistTaps="handled">
        <Field label="Business name" value={name} onChange={setName} placeholder="e.g. Green Acres Farm" />
        <View style={{ gap: 8 }}>
          <Muted>What kind of business?</Muted>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TYPES.map((t) => (
              <Chip key={t} label={t} active={t === type} onPress={() => setType(t)} />
            ))}
          </View>
        </View>
        <StatePicker value={state} onChange={setState} label="Where is it?" />
        <Button label="Create business" icon="checkmark" onPress={save} style={{ marginTop: 8 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
