
import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch } from 'react-redux';

import { Food } from '../../types/Food';
import { addToCart } from '../../redux/slices/cartSlice';
import { AppDispatch } from '../../redux/store';

import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import {
  toggleFavorite,
} from '../../redux/slices/favoriteSlice';
import { saveFavorites } from '../../services/favoriteService';

type FoodDetailRoute = RouteProp<
  { FoodDetail: { food: Food } },
  'FoodDetail'
>;

export default function FoodDetailScreen() {
  const route = useRoute<FoodDetailRoute>();
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();
  const favorites = useSelector(
    (state: RootState) => state.favorite.items
  );
  const food = route.params.food;

  const isFavorite = favorites.some(
    (item) => item.id === food.id
  );

  const handleToggleFavorite = async () => {
    const updatedFavorites = isFavorite
      ? favorites.filter((item) => item.id !== food.id)
      : [...favorites, food];

    dispatch(toggleFavorite(food));
    await saveFavorites(updatedFavorites);

    Alert.alert(
      'IUHFood',
      isFavorite
        ? 'Đã xóa khỏi danh sách yêu thích!'
        : 'Đã thêm vào danh sách yêu thích!'
    );
  };

  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const handleAddToCart = () => {
    if (!food.isAvailable) return;

    dispatch(addToCart(food));

    Alert.alert(
      'IUHFood',
      `Đã thêm ${food.name} vào giỏ hàng!`
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>‹ Quay lại</Text>
        </TouchableOpacity>

        <View style={[styles.main, isTablet && styles.tabletMain]}>
          <Image
            source={{ uri: food.image }}
            style={[styles.image, isTablet && styles.tabletImage]}
            resizeMode="cover"
          />

          <View style={styles.details}>
            <Text style={styles.category}>{food.category}</Text>

            <Text style={styles.name}>{food.name}</Text>

            <View style={styles.ratingRow}>
              <Text style={styles.rating}>⭐ {food.rating}/5</Text>
              <Text style={styles.sold}>Đã bán {food.sold}</Text>
            </View>

            <Text style={styles.price}>
              {food.price.toLocaleString('vi-VN')}đ
            </Text>

            <View style={styles.divider} />

            <Text style={styles.heading}>Mô tả món ăn</Text>

            <Text style={styles.description}>
              {food.description}
            </Text>

            <Text
              style={[
                styles.availability,
                !food.isAvailable && styles.unavailable,
              ]}
            >
              {food.isAvailable ? '● Còn hàng' : '● Hết hàng'}
            </Text>

            <TouchableOpacity
              style={[
                styles.button,
                !food.isAvailable && styles.disabledButton,
              ]}
              disabled={!food.isAvailable}
              onPress={handleAddToCart}
            >
              <Text style={styles.buttonText}>
                {food.isAvailable
                  ? 'THÊM VÀO GIỎ HÀNG'
                  : 'MÓN ĂN TẠM HẾT'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={handleToggleFavorite}
            >
              <Text style={styles.favoriteButtonText}>
                {isFavorite ? '♥ ĐÃ YÊU THÍCH' : '♡ THÊM VÀO YÊU THÍCH'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  backButton: {
    marginBottom: 15,
  },
  backText: {
    color: '#E84C3D',
    fontSize: 17,
    fontWeight: 'bold',
  },
  main: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
  },
  tabletMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 260,
    backgroundColor: '#EEEEEE',
  },
  tabletImage: {
    width: '50%',
    height: 420,
  },
  details: {
    padding: 18,
    flex: 1,
  },
  category: {
    color: '#888888',
    fontSize: 14,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 12,
  },
  rating: {
    color: '#E89B00',
    fontWeight: 'bold',
  },
  sold: {
    color: '#888888',
  },
  price: {
    color: '#E84C3D',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 18,
  },
  heading: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: '#666666',
  },
  availability: {
    color: '#2E9D50',
    fontWeight: 'bold',
    marginTop: 18,
  },
  unavailable: {
    color: '#D32F2F',
  },
  button: {
    backgroundColor: '#E84C3D',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: '#AAAAAA',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  favoriteButton: {
    borderWidth: 1,
    borderColor: '#E84C3D',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },

  favoriteButtonText: {
    color: '#E84C3D',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
