import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Chip, Muted, Row, Section } from '@/components/ui';
import { C, R } from '@/constants/theme';
import { crops, getDisease, type CropId } from '@/data/diseases';
import { detect } from '@/lib/detector';
import { shortDate } from '@/lib/format';
import { useMine } from '@/lib/hooks';
import { saveDiagnosis } from '@/lib/store';

const WANT_BASE64 = !!process.env.EXPO_PUBLIC_DETECT_URL;

export default function Doctor() {
  const history = useMine('diagnoses');
  const [crop, setCrop] = useState<CropId>('cassava');
  const [photo, setPhoto] = useState<{ uri: string; base64?: string | null } | null>(null);
  const [ticked, setTicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const cropInfo = crops.find((c) => c.id === crop)!;

  const pick = async (camera: boolean) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert('Permission needed', camera ? 'Allow camera access to photograph your crop.' : 'Allow photo access to choose a picture.');
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, base64: WANT_BASE64 };
    const res = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled && res.assets[0]) setPhoto({ uri: res.assets[0].uri, base64: res.assets[0].base64 });
  };

  const run = async () => {
    if (!ticked.length) return Alert.alert('Tick what you see', 'Choose at least one symptom so AgroGain can narrow it down.');
    setBusy(true);
    try {
      const result = await detect(crop, ticked, photo?.base64 ?? undefined);
      const d = saveDiagnosis({ crop, symptoms: ticked, photoUri: photo?.uri, diseaseId: result.diseaseId, confidence: result.confidence });
      router.push(`/doctor/${d.id}`);
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id: string) => setTicked((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  return (
    <ScrollView contentContainerStyle={st.page}>
      <Muted>1. Which crop?</Muted>
      <View style={st.wrap}>
        {crops.map((c) => (
          <Chip key={c.id} label={c.name} active={c.id === crop} onPress={() => { setCrop(c.id); setTicked([]); }} />
        ))}
      </View>

      <Muted>2. Take a clear photo of the affected leaf, stem or fruit</Muted>
      {photo ? (
        <View>
          <Image source={{ uri: photo.uri }} style={st.photo} contentFit="cover" />
          <Pressable onPress={() => setPhoto(null)} style={st.clear} accessibilityLabel="Remove photo">
            <Ionicons name="close" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : (
        <Row>
          <Pressable onPress={() => pick(true)} style={st.photoBtn}>
            <Ionicons name="camera" size={26} color={C.green} />
            <Text style={st.photoText}>Snap photo</Text>
          </Pressable>
          <Pressable onPress={() => pick(false)} style={st.photoBtn}>
            <Ionicons name="images" size={26} color={C.green} />
            <Text style={st.photoText}>Upload</Text>
          </Pressable>
        </Row>
      )}

      <Muted>3. What do you see on the {cropInfo.name.toLowerCase()}?</Muted>
      <View style={{ gap: 8 }}>
        {cropInfo.symptoms.map((sy) => {
          const on = ticked.includes(sy.id);
          return (
            <Pressable key={sy.id} onPress={() => toggle(sy.id)} style={[st.symptom, on && { borderColor: C.green, backgroundColor: C.greenSoft }]}>
              <Ionicons name={on ? 'checkbox' : 'square-outline'} size={22} color={on ? C.green : C.faint} />
              <Text style={st.symptomText}>{sy.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {busy ? <ActivityIndicator color={C.green} style={{ marginVertical: 14 }} /> : <Button label="Check my crop" icon="medkit" onPress={run} />}
      <Muted style={{ fontSize: 12 }}>
        {WANT_BASE64
          ? 'Your photo is analysed by the AgroGain model, with your symptoms as a backup.'
          : 'AgroGain matches your symptoms against common Nigerian crop diseases. The photo is saved with the result for your records and for your extension officer.'}
      </Muted>

      {history.length > 0 && (
        <>
          <Section>Past checks</Section>
          {[...history].reverse().slice(0, 10).map((h) => (
            <Pressable key={h.id} onPress={() => router.push(`/doctor/${h.id}`)}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                {h.photoUri ? <Image source={{ uri: h.photoUri }} style={st.thumb} /> : <View style={[st.thumb, { backgroundColor: C.greenSoft }]} />}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.text, fontWeight: '600' }}>{h.diseaseId ? getDisease(h.diseaseId).name : 'No clear match'}</Text>
                  <Muted style={{ fontSize: 12 }}>
                    {crops.find((c) => c.id === h.crop)?.name} · {shortDate(h.at)}
                  </Muted>
                </View>
                {h.diseaseId && <Badge label={`${Math.round(h.confidence * 100)}%`} tone="muted" />}
              </Card>
            </Pressable>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 48 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoBtn: { flex: 1, height: 110, borderRadius: R.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.green, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.surface },
  photoText: { color: C.green, fontWeight: '700' },
  photo: { width: '100%', height: 220, borderRadius: R.lg },
  clear: { position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  symptom: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.md, padding: 12, borderWidth: 1.5, borderColor: C.line },
  symptomText: { color: C.text, fontSize: 15, flex: 1 },
  thumb: { width: 48, height: 48, borderRadius: 10 },
});
