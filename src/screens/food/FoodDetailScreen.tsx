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
import { useDispatch, useSelector } from 'react-redux';

import { Food } from '../../types/Food';
import { addToCart } from '../../redux/slices/cartSlice';
import { AppDispatch, RootState } from '../../redux/store';
import { toggleFavorite } from '../../redux/slices/favoriteSlice';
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

  const { width, height } = useWindowDimensions();
  const isWide = width >= 600;
  const isCompactLandscape = width > height && height < 500;

  const handleAddToCart = () => {
    if (!food.isAvailable) return;

    dispatch(addToCart(food));

    Alert.alert(
      'IUHFood',
      `Đã thêm ${food.name} vào giỏ hàng!`
    );
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          isCompactLandscape && { padding: 10, paddingBottom: 10 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={[
            styles.backButton,
            isCompactLandscape && { marginBottom: 6 },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>‹ Quay lại</Text>
        </TouchableOpacity>

        <View style={[styles.main, isWide && styles.tabletMain]}>
          <Image
            source={{ uri: food.image }}
            style={[
              styles.image,
              isWide && styles.tabletImage,
              isCompactLandscape && {
                width: '42%',
                height: Math.max(190, height - 85),
              },
            ]}
            resizeMode="cover"
          />

          <View
            style={[
              styles.details,
              isCompactLandscape && { padding: 12 },
            ]}
          >
            <Text style={styles.category}>{food.category}</Text>

            <Text
              style={[
                styles.name,
                isCompactLandscape && { fontSize: 18, marginTop: 2 },
              ]}
              numberOfLines={1}
            >
              {food.name}
            </Text>

            <View
              style={[
                styles.ratingRow,
                isCompactLandscape && { marginTop: 4 },
              ]}
            >
              <Text style={styles.rating}>⭐ {food.rating}/5</Text>
              <Text style={styles.sold}>Đã bán {food.sold}</Text>
              <Text
                style={[
                  styles.availability,
                  { marginTop: 0 },
                  !food.isAvailable && styles.unavailable,
                ]}
              >
                {food.isAvailable ? '● Còn hàng' : '● Hết hàng'}
              </Text>
            </View>

            <Text
              style={[
                styles.price,
                isCompactLandscape && { fontSize: 19, marginTop: 6 },
              ]}
            >
              {food.price.toLocaleString('vi-VN')}đ
            </Text>

            <View
              style={[
                styles.divider,
                isCompactLandscape && { marginVertical: 8 },
              ]}
            />

            <Text
              style={[
                styles.description,
                isCompactLandscape && { fontSize: 13, lineHeight: 18 },
              ]}
              numberOfLines={isCompactLandscape ? 2 : undefined}
            >
              {food.description}
            </Text>

            <View
              style={
                isCompactLandscape
                  ? { flexDirection: 'row', gap: 8, marginTop: 10 }
                  : undefined
              }
            >
              <TouchableOpacity
                style={[
                  styles.button,
                  isCompactLandscape && { flex: 1, marginTop: 0, padding: 10 },
                  !food.isAvailable && styles.disabledButton,
                ]}
                disabled={!food.isAvailable}
                onPress={handleAddToCart}
              >
                <Text
                  style={[
                    styles.buttonText,
                    isCompactLandscape && { fontSize: 13 },
                  ]}
                >
                  {food.isAvailable
                    ? 'THÊM VÀO GIỎ'
                    : 'TẠM HẾT'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.favoriteButton,
                  isCompactLandscape && { flex: 1, marginTop: 0, padding: 10 },
                ]}
                onPress={handleToggleFavorite}
              >
                <Text
                  style={[
                    styles.favoriteButtonText,
                    isCompactLandscape && { fontSize: 13 },
                  ]}
                >
                  {isFavorite ? '♥ ĐÃ THÍCH' : '♡ YÊU THÍCH'}
                </Text>
              </TouchableOpacity>
            </View>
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
    height: 360,
  },
  details: {
    padding: 18,
    flex: 1,
  },
  category: {
    color: '#888888',
    fontSize: 13,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 10,
    alignItems: 'center',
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
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 14,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#666666',
  },
  availability: {
    color: '#2E9D50',
    fontWeight: 'bold',
  },
  unavailable: {
    color: '#D32F2F',
  },
  button: {
    backgroundColor: '#E84C3D',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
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
    marginTop: 12,
  },
  favoriteButtonText: {
    color: '#E84C3D',
    fontWeight: 'bold',
    fontSize: 14,
  },
});