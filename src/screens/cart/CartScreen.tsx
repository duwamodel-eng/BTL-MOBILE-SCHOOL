
import React from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { Text, Button } from 'tamagui';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../redux/store';
import { useNavigation } from '@react-navigation/native';
import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} from '../../redux/slices/cartSlice';

export default function CartScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<any>();
  const cartItems = useSelector(
    (state: RootState) => state.cart.items
  );

  const total = cartItems.reduce(
    (sum, item) => sum + item.food.price * item.quantity,
    0
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Giỏ hàng của tôi</Text>

      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.food.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Giỏ hàng chưa có món ăn nào!
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image
              source={{ uri: item.food.image }}
              style={styles.image}
            />

            <View style={styles.details}>
              <Text style={styles.name}>
                {item.food.name}
              </Text>

              <Text style={styles.price}>
                {item.food.price.toLocaleString('vi-VN')}đ
              </Text>

              <View style={styles.quantityRow}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() =>
                    dispatch(decreaseQuantity(item.food.id))
                  }
                >
                  <Text>-</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>
                  {item.quantity}
                </Text>

                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() =>
                    dispatch(increaseQuantity(item.food.id))
                  }
                >
                  <Text>+</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      'Xóa món ăn',
                      'Bạn có muốn xóa món này?',
                      [
                        { text: 'Hủy', style: 'cancel' },
                        {
                          text: 'Xóa',
                          style: 'destructive',
                          onPress: () =>
                            dispatch(removeFromCart(item.food.id)),
                        },
                      ]
                    )
                  }
                >
                  <Text style={styles.remove}>Xóa</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <Text style={styles.total}>
          Tổng tiền: {total.toLocaleString('vi-VN')}đ
        </Text>

        <Button
          style={styles.checkoutButton}
          disabled={cartItems.length === 0}
          onPress={() => navigation.navigate('Checkout')}
        >
          <Text style={styles.checkoutText}>
            Tiến hành đặt hàng
          </Text>
        </Button>
      </View>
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
    padding: 18,
    color: '#E84C3D',
    backgroundColor: '#FFFFFF',
  },
  list: {
    padding: 12,
    flexGrow: 1,
  },
  empty: {
    textAlign: 'center',
    marginTop: 50,
    color: '#888888',
    fontSize: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 10,
    elevation: 2,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  details: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  price: {
    color: '#E84C3D',
    fontWeight: 'bold',
    marginTop: 5,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 12,
  },
  quantityButton: {
    width: 28,
    height: 28,
    backgroundColor: '#EEEEEE',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    fontWeight: 'bold',
  },
  remove: {
    color: '#E84C3D',
    marginLeft: 10,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    elevation: 5,
  },
  total: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  checkoutButton: {
    backgroundColor: '#E84C3D',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  checkoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
