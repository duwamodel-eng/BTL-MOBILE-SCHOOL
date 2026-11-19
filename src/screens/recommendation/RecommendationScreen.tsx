
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

import { getFoods } from '../../services/foodService';
import { Food } from '../../types/Food';
import FoodCard from '../../components/FoodCard';
import { AppDispatch } from '../../redux/store';
import { addToCart } from '../../redux/slices/cartSlice';
import { useNavigation } from '@react-navigation/native';

export default function RecommendationScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<any>();

  const handleFoodDetail = (food: Food) => {
    navigation.navigate('FoodDetail', { food });
  };
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { width } = useWindowDimensions();
  const numColumns = width >= 700 ? 3 : 2;

  useEffect(() => {
    const loadFoods = async () => {
      try {
        const data = await getFoods();
        setFoods(data.filter((food) => food.isAvailable));
      } catch (err) {
        setError('Không thể tải danh sách gợi ý.');
      } finally {
        setLoading(false);
      }
    };

    loadFoods();
  }, []);

  // Tính điểm gợi ý dựa trên đánh giá và lượt bán
  const recommendedFoods = useMemo(() => {
    const maxSold = Math.max(
      ...foods.map((food) => food.sold),
      1
    );

    return foods
      .map((food) => {
        const ratingScore = (food.rating / 5) * 60;
        const soldScore = (food.sold / maxSold) * 40;

        return {
          ...food,
          recommendationScore: ratingScore + soldScore,
        };
      })
      .sort(
        (a, b) =>
          b.recommendationScore - a.recommendationScore
      )
      .slice(0, 8);
  }, [foods]);

  const handleAddFood = (food: Food) => {
    dispatch(addToCart(food));

    Alert.alert(
      'IUHFood',
      `Đã thêm ${food.name} vào giỏ hàng!`
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        key={numColumns}
        data={recommendedFoods}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FoodCard
            food={item}
            onAdd={handleAddFood}
            onPressDetail={handleFoodDetail}
          />
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Gợi ý món ăn AI</Text>

            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>
                MÓN NGON DÀNH CHO BẠN
              </Text>
              <Text style={styles.bannerDescription}>
                Hệ thống lựa chọn món ăn dựa trên đánh giá
                và mức độ phổ biến.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Top món ăn được đề xuất
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.center}>
            {loading ? (
              <ActivityIndicator size="large" color="#E84C3D" />
            ) : (
              <Text style={styles.message}>
                {error || 'Chưa có món ăn phù hợp.'}
              </Text>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  list: {
    paddingBottom: 20,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#E84C3D',
    padding: 18,
  },
  banner: {
    backgroundColor: '#FFE2D9',
    marginHorizontal: 15,
    padding: 18,
    borderRadius: 12,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#C0392B',
  },
  bannerDescription: {
    fontSize: 13,
    color: '#73352D',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
    color: '#222222',
  },
  center: {
    padding: 30,
    alignItems: 'center',
  },
  message: {
    color: '#777777',
    textAlign: 'center',
  },
});
