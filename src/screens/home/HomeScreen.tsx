
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getCurrentUser } from '../../services/userService';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  useWindowDimensions,
  Animated,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { getFoods } from '../../services/foodService';
import { Food } from '../../types/Food';
import FoodCard from '../../components/FoodCard';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store';
import { addToCart } from '../../redux/slices/cartSlice';
import { useNavigation } from '@react-navigation/native';
import { Button, Input } from 'tamagui';
import Fuse from 'fuse.js';

const categories = [
  'Tất cả',
  'Cơm',
  'Phở',
  'Gà rán',
  'Pizza',
  'Trà sữa',
  'Đồ uống',
];

// Chuẩn hóa tiếng Việt để tìm kiếm không dấu
const normalizeText = (text: string) => {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
};

export default function HomeScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<any>();
  const [deliveryAddress, setDeliveryAddress] = useState('');
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadDeliveryAddress = async () => {
        try {
          const user = await getCurrentUser();

          if (isActive) {
            setDeliveryAddress(
              user?.address?.trim() || 'Chưa có địa chỉ'
            );
          }
        } catch (error) {
          if (isActive) {
            setDeliveryAddress('Chưa có địa chỉ');
          }
        }
      };

      loadDeliveryAddress();

      return () => {
        isActive = false;
      };
    }, [])
  );
  const handleFoodDetail = (food: Food) => {
    navigation.navigate('FoodDetail', { food });
  };
  const [foods, setFoods] = useState<Food[]>([]);

  const fuse = useMemo(() => {
    const searchableFoods = foods.map((food) => ({
      food,
      searchName: normalizeText(food.name),
    }));

    return new Fuse(searchableFoods, {
      keys: ['searchName'],
      threshold: 0.3,
      ignoreLocation: true,
      minMatchCharLength: 2,
      isCaseSensitive: false,
    });
  }, [foods]);


  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState('Tất cả');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const { width } = useWindowDimensions();
  const numColumns = width >= 700 ? 3 : 2;
  const bannerOpacity = React.useRef(
    new Animated.Value(0)
  ).current;

  const bannerTranslateY = React.useRef(
    new Animated.Value(20)
  ).current;

  // Lấy dữ liệu món ăn từ MockAPI
  const loadFoods = async () => {
    try {
      setError('');

      const data = await getFoods();
      setFoods(data);
    } catch (err) {
      setError('Không thể tải dữ liệu món ăn. Vui lòng thử lại.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadFoods();

    Animated.parallel([
      Animated.timing(bannerOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(bannerTranslateY, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Tìm kiếm món ăn không phân biệt chữ hoa, chữ thường và dấu tiếng Việt


  const filteredFoods = useMemo(() => {
    const rawKeyword = search.trim().toLocaleLowerCase('vi-VN');

    if (!rawKeyword) {
      return foods.filter((food) =>
        selectedCategory === 'Tất cả' ||
        food.category === selectedCategory
      );
    }

    // Kiểm tra từ khóa có dấu tiếng Việt hay không
    const hasAccent =
      /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i
        .test(rawKeyword);

    let results: Food[];

    if (hasAccent) {
      // Có dấu: tìm trực tiếp trên tên món, giữ nguyên dấu
      results = foods.filter((food) =>
        food.name
          .toLocaleLowerCase('vi-VN')
          .includes(rawKeyword)
      );
    } else {
      // Không dấu: dùng Fuse.js trên tên món đã chuẩn hóa
      results = fuse.search(normalizeText(rawKeyword))
        .map((item) => item.item.food);
    }

    return results.filter((food) =>
      selectedCategory === 'Tất cả' ||
      food.category === selectedCategory
    );
  }, [foods, fuse, search, selectedCategory]);

  // Làm mới danh sách
  const onRefresh = () => {
    setRefreshing(true);
    loadFoods();
  };

  // Thêm món ăn (sẽ kết nối Redux Cart ở bước tiếp theo)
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
        data={filteredFoods}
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
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#E84C3D']}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.logo}>IUHFood</Text>
                <Text style={styles.subtitle}>
                  Đặt món ngon, giao tận nơi
                </Text>
              </View>

              <Text
                style={styles.delivery}
                numberOfLines={2}
              >
                📍 {deliveryAddress || 'Chưa có địa chỉ'}
              </Text>
            </View>

            {/* Search */}
            <Input
              style={styles.search}
              placeholder="🔍 Tìm món ăn bạn yêu thích..."
              value={search}
              onChangeText={setSearch}
            />

            {/* Banner */}
            <Animated.View
              style={[
                styles.banner,
                {
                  opacity: bannerOpacity,
                  transform: [{ translateY: bannerTranslateY }],
                },
              ]}
            >
              <Text style={styles.bannerTitle}>
                ĐẶT MÓN NGAY!
              </Text>

              <Text style={styles.bannerSubtitle}>
                Thưởng thức món ngon mỗi ngày cùng IUHFood
              </Text>
            </Animated.View>
            {/* Categories */}
            <Text style={styles.sectionTitle}>
              Danh mục món ăn
            </Text>

            <FlatList
              horizontal
              data={categories}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryButton,
                    selectedCategory === item &&
                    styles.selectedCategory,
                  ]}
                  onPress={() => setSelectedCategory(item)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === item &&
                      styles.selectedCategoryText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <Text style={styles.sectionTitle}>
              Món ăn dành cho bạn
            </Text>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#E84C3D" />
              <Text style={styles.message}>
                Đang tải món ăn...
              </Text>
            </View>
          ) : (
            <View style={styles.center}>
              <Text style={styles.message}>
                {error || 'Không tìm thấy món ăn phù hợp.'}
              </Text>

              {error !== '' && (
                <Button
                  backgroundColor="#E84C3D"
                  color="white"
                  style={{ marginTop: 15 }}
                  onPress={() => {
                    setLoading(true);
                    loadFoods();
                  }}
                >
                  Thử lại
                </Button>
              )}
            </View>
          )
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
  header: {
    backgroundColor: '#E84C3D',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 3,
  },
  delivery: {
    color: '#FFFFFF',
    fontSize: 12,
    maxWidth: '48%',
    flexShrink: 1,
    textAlign: 'right',
    lineHeight: 18,
  },
  search: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    paddingHorizontal: 15,
    height: 45,
    borderRadius: 10,
    fontSize: 14,
  },
  banner: {
    backgroundColor: '#FFD6C9',
    marginHorizontal: 15,
    padding: 20,
    borderRadius: 12,
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#C0392B',
  },
  bannerSubtitle: {
    fontSize: 13,
    color: '#73352D',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
    color: '#222222',
  },
  categoryList: {
    paddingHorizontal: 10,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 5,
  },
  selectedCategory: {
    backgroundColor: '#E84C3D',
  },
  categoryText: {
    fontSize: 13,
    color: '#333333',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  center: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    marginTop: 12,
    fontSize: 14,
    color: '#777777',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#E84C3D',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
