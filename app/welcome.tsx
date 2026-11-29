import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, type IconName } from '@/components/ui';
import { C } from '@/constants/theme';
import { loadDemo } from '@/lib/demo';

const points: [IconName, string, string][] = [
  ['briefcase-outline', 'All your businesses', 'Farms, shops and processing in one place.'],
  ['cube-outline', 'Stock and sales', 'Know what you have, what sold and what you made.'],
  ['scan-outline', 'Crop doctor', 'Spot crop diseases and get a treatment plan.'],
  ['calendar-outline', 'Farm calendar', 'Daily tasks and planting roadmaps for your state.'],
];

export default function Welcome() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.green }}>
      <ScrollView contentContainerStyle={st.page}>
        <View style={st.logo}>
          <Ionicons name="leaf" size={34} color={C.green} />
        </View>
        <Text style={st.brand}>AgroGain</Text>
        <Text style={st.tag}>Run your agribusiness from your pocket.</Text>
        <View style={{ gap: 18, marginTop: 28 }}>
          {points.map(([icon, title, text]) => (
            <View key={title} style={st.point}>
              <Ionicons name={icon} size={24} color="#CDE7D4" />
              <View style={{ flex: 1 }}>
                <Text style={st.pointTitle}>{title}</Text>
                <Text style={st.pointText}>{text}</Text>
              </View>
            </View>
          ))}
        </View>
        <View style={{ flex: 1, minHeight: 32 }} />
        <Button label="Create your business" onPress={() => router.push('/business/new')} style={{ backgroundColor: '#FFFFFF' }} textColor={C.green} />
        <Button
          label="Explore with a sample farm"
          variant="ghost"
          textColor="#FFFFFF"
          onPress={() => {
            loadDemo();
            router.replace('/');
          }}
          style={{ marginTop: 6 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  page: { flexGrow: 1, padding: 24, paddingTop: 48 },
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  brand: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', letterSpacing: -1, marginTop: 20 },
  tag: { color: '#CDE7D4', fontSize: 17, marginTop: 6 },
  point: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  pointTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  pointText: { color: '#CDE7D4', fontSize: 14, marginTop: 2 },
});
