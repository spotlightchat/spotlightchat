import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

const games = [
  { name: 'Steam', desc: 'PC Games Marketplace' },
  { name: 'Xbox', desc: 'Console & Cloud Gaming' },
  { name: 'PlayStation', desc: 'Console & Online Games' },
  { name: 'Epic Games', desc: 'Free & Premium Games' },
];

export default function GamesScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Games</Text>

      {games.map((g) => (
        <View key={g.name} style={styles.card}>
          <Text style={styles.name}>{g.name}</Text>
          <Text style={styles.desc}>{g.desc}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F5F7', padding: 20 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 18, marginBottom: 14 },
  name: { fontSize: 16, fontWeight: '600' },
  desc: { fontSize: 14, color: '#666', marginTop: 4 },
});
