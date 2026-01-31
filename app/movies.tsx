import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';

const platforms = [
  { name: 'Netflix', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/75/Netflix_icon.svg' },
  { name: 'Hulu', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Hulu_Logo.svg' },
  { name: 'Prime Video', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Prime_Video.png' },
  { name: 'Disney+', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_logo.svg' },
];

export default function MoviesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Movies & Streaming</Text>

      <FlatList
        data={platforms}
        keyExtractor={(item) => item.name}
        numColumns={2}
        renderItem={({ item }) => (
          <Pressable style={styles.card}>
            <Image source={{ uri: item.logo }} style={styles.logo} />
            <Text style={styles.name}>{item.name}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F5F7', padding: 20 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 20 },
  card: { backgroundColor: '#FFF', flex: 1, margin: 8, borderRadius: 16, padding: 20, alignItems: 'center' },
  logo: { width: 60, height: 60, resizeMode: 'contain' },
  name: { marginTop: 10, fontSize: 14, fontWeight: '500' },
});
