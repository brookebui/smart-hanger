import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { layout } from '../theme';

export default function Profile() {
  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={layout.page}>
        <Text accessibilityRole="header" style={layout.heading}>Profile</Text>
        <Text style={layout.supporting}>You’re using the Smart Hanger demo. Your outfit choices stay in this session.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
