
import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { addToCart } from '../../redux/slices/cartSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

import { RootState, AppDispatch } from '../../redux/store';
import {
  toggleFavorite,
  setFavorites,
} from '../../redux/slices/favoriteSlice';
import {
  getFavorites,
  saveFavorites,
} from '../../services/favoriteService';
import { Food } from '../../types/Food';
import FoodCard from '../../components/FoodCard';

export default function FavoriteScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<any>();

  const favorites = useSelector(
    (state: RootState) => state.favorite.items
  );

  const { width } = useWindowDimensions();
  const numColumns = width >= 700 ? 3 : 2;

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getFavorites();
        dispatch(setFavorites(data));
      } catch (error) {
        Alert.alert('Thông báo', 'Không thể tải danh sách yêu thích.');
      }
    };

    loadData();
  }, [dispatch]);

  const handleRemoveFavorite = async (food: Food) => {
    const updatedFavorites = favorites.filter(
      (item) => item.id !== food.id
    );

    dispatch(setFavorites(updatedFavorites));
    await saveFavorites(updatedFavorites);
  };

  const handleFoodDetail = (food: Food) => {
    navigation.navigate('FoodDetail', { food });
  };

  const handleAddFood = (food: Food) => {
    if (!food.isAvailable) {
      Alert.alert('Thông báo', 'Món ăn hiện đã hết hàng!');
      return;
    }

    // Thêm món ăn trực tiếp vào Redux Cart
    dispatch(addToCart(food));

    // Thông báo thêm thành công
    Alert.alert(
      'Thành công',
      `Đã thêm "${food.name}" vào giỏ hàng!`
    );
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
    >
      <Text style={styles.title}>
        Món ăn yêu thích
      </Text>

      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>♡</Text>

          <Text style={styles.emptyText}>
            Bạn chưa có món ăn yêu thích
          </Text>

          <Text style={styles.subText}>
            Hãy chọn món ăn và thêm vào danh sách yêu thích nhé!
          </Text>
        </View>
      ) : (
        <FlatList
          key={numColumns}
          data={favorites}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <FoodCard
                food={item}
                onAdd={handleAddFood}
                onPressDetail={handleFoodDetail}
              />

              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveFavorite(item)}
              >
                <Text style={styles.removeText}>
                  ♥ Bỏ yêu thích
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    padding: 16,
    color: '#222222',
    backgroundColor: '#FFFFFF',
  },
  list: {
    paddingHorizontal: 6,
    paddingBottom: 20,
  },
  item: {
    flex: 1,
  },
  removeButton: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 6,
    marginBottom: 10,
    padding: 9,
    borderRadius: 8,
    alignItems: 'center',
  },
  removeText: {
    color: '#E84C3D',
    fontWeight: 'bold',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  emptyIcon: {
    fontSize: 60,
    color: '#E84C3D',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
    color: '#222222',
    textAlign: 'center',
  },
  subText: {
    color: '#888888',
    textAlign: 'center',
    marginTop: 8,
  },
});
