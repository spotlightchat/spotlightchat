import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useState } from 'react';

export default function ExploreScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [tiles, setTiles] = useState([...Array(12)]); // your 12 tiles

  const onRefresh = () => {
    setRefreshing(true);

    // Simulate refresh (replace with actual data fetch)
    setTimeout(() => {
      setTiles([...Array(12)]); // refresh tiles
      setRefreshing(false);
    }, 1000);
  };

  const renderItem = (_: any, index: number) => (
    <View key={index} style={styles.tile} />
  );

  return (
    <FlatList
      data={tiles}
      keyExtractor={(_, index) => index.toString()}
      numColumns={2}
      columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 12 }}
      ListHeaderComponent={
        <>
          <Text style={styles.title}>Explore</Text>
          <TextInput
            placeholder="Search"
            placeholderTextColor="#999"
            style={styles.search}
          />
        </>
      }
      renderItem={renderItem}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#eb253f"
          colors={['#eb253f']}
        />
      }
      contentContainerStyle={{ padding: 20 }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5F7',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 14,
  },
  search: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
  },
  tile: {
    flex: 1,
    height: 140,
    backgroundColor: '#DDD',
    borderRadius: 14,
  },
});
