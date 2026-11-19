
import React from 'react';
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { Card, Text } from 'tamagui';
import { Food } from '../types/Food';

interface Props {
  food: Food;
  onAdd: (food: Food) => void;
  onPressDetail: (food: Food) => void;
}

export default function FoodCard({
  food,
  onAdd,
  onPressDetail,
}: Props) {
  return (
    <Card style={styles.card}>
      {/* Nhấn vào khu vực này để xem chi tiết món ăn */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onPressDetail(food)}
        style={styles.detailArea}
      >
        <Image
          source={{ uri: food.image }}
          style={styles.image}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={1}>
            {food.name}
          </Text>

          <Text style={styles.category}>
            {food.category}
          </Text>

          <View style={styles.info}>
            <Text style={styles.rating}>
              ⭐ {food.rating}
            </Text>

            <Text style={styles.sold}>
              Đã bán {food.sold}
            </Text>
          </View>

          <Text style={styles.price}>
            {food.price.toLocaleString('vi-VN')}đ
          </Text>
        </View>
      </TouchableOpacity>

      {/* Nút thêm giỏ hàng hoạt động độc lập */}
      <View style={styles.bottom}>
        <Text style={styles.hint}>Xem chi tiết món ăn</Text>

        <TouchableOpacity
          style={[
            styles.addButton,
            !food.isAvailable && styles.disabledButton,
          ]}
          disabled={!food.isAvailable}
          activeOpacity={0.8}
          onPress={() => onAdd(food)}
        >
          <Text style={styles.addText}>
            {food.isAvailable ? '+' : 'Hết'}
          </Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    borderWidth: 0,
  },
  detailArea: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 125,
    backgroundColor: '#EEEEEE',
  },
  content: {
    padding: 10,
  },
  name: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
  },
  category: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  rating: {
    fontSize: 12,
    color: '#E89B00',
  },
  sold: {
    fontSize: 11,
    color: '#888888',
  },
  price: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#E84C3D',
    marginTop: 10,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  hint: {
    fontSize: 11,
    color: '#888888',
  },
  addButton: {
    minWidth: 48,
    height: 36,
    paddingHorizontal: 8,
    borderRadius: 18,
    backgroundColor: '#E84C3D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#999999',
  },
  addText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
