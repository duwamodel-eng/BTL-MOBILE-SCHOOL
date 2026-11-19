
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { getOrders } from '../../services/orderService';
import { Order } from '../../types/Order';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { getCurrentUser } from '../../services/userService';

interface OrderFood {
  foodId: string;
  name: string;
  quantity: number;
  price: number;
}

export default function OrderHistoryScreen() {
  const navigation = useNavigation<any>();

  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      setError('');

      const currentUser = await getCurrentUser();

      if (!currentUser) {
        setOrders([]);
        return;
      }

      const data = await getOrders();

      const myOrders = data.filter(
        (order) => order.userId === currentUser.id
      );

      myOrders.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

      setOrders(myOrders);
    } catch (err) {
      setError('Không thể tải lịch sử đơn hàng.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return '#E89B00';
      case 'Confirmed':
        return '#2196F3';
      case 'Preparing':
        return '#9C27B0';
      case 'Delivering':
        return '#FF7043';
      case 'Completed':
        return '#2E9D50';
      case 'Cancelled':
        return '#D32F2F';
      default:
        return '#777777';
    }
  };

  const getStatusText = (status: string) => {
    const statuses: Record<string, string> = {
      Pending: 'Chờ xác nhận',
      Confirmed: 'Đã xác nhận',
      Preparing: 'Đang chuẩn bị',
      Delivering: 'Đang giao hàng',
      Completed: 'Đã hoàn thành',
      Cancelled: 'Đã hủy',
    };

    return statuses[status] || status;
  };

  const renderOrder = ({ item }: { item: Order }) => {
    let foods: OrderFood[] = [];

    try {
      foods = JSON.parse(item.itemsJson);
    } catch {
      foods = [];
    }

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('OrderDetail', { order: item })}
      >
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>
            Đơn hàng #{item.id}
          </Text>

          <Text
            style={[
              styles.status,
              { color: getStatusColor(item.status) },
            ]}
          >
            {getStatusText(item.status)}
          </Text>
        </View>

        <Text style={styles.customer}>
          Người nhận: {item.customerName}
        </Text>

        <Text style={styles.address}>
          Địa chỉ: {item.address}
        </Text>

        <View style={styles.divider} />

        {foods.map((food, index) => (
          <View
            key={`${food.foodId}-${index}`}
            style={styles.foodRow}
          >
            <Text style={styles.foodName}>
              {food.name} x {food.quantity}
            </Text>

            <Text style={styles.foodPrice}>
              {(food.price * food.quantity).toLocaleString('vi-VN')}đ
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.payment}>
            Thanh toán: {item.paymentMethod}
          </Text>

          <Text style={styles.total}>
            {Number(item.total).toLocaleString('vi-VN')}đ
          </Text>
        </View>

        <Text style={styles.date}>
          Ngày đặt: {new Date(item.createdAt).toLocaleString('vi-VN')}
        </Text>
      </TouchableOpacity>
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <View
        style={[
          styles.contentWrapper,
          { maxWidth: isTablet ? 750 : undefined },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>
            Lịch sử đơn hàng
          </Text>

          <TouchableOpacity
            onPress={handleRefresh}
            disabled={refreshing}
          >
            <Text style={styles.refreshText}>
              Làm mới
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#E84C3D" />
            <Text>Đang tải đơn hàng...</Text>
          </View>
        ) : error !== '' ? (
          <View style={styles.center}>
            <Text>{error}</Text>

            <TouchableOpacity onPress={handleRefresh}>
              <Text style={styles.refreshText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item) => item.id}
            renderItem={renderOrder}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={['#E84C3D']}
              />
            }
            ListEmptyComponent={
              <Text style={styles.empty}>
                Bạn chưa có đơn hàng nào.
              </Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#E84C3D',
  },
  refreshText: {
    color: '#E84C3D',
    fontWeight: 'bold',
  },
  list: {
    padding: 12,
    paddingBottom: 25,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222222',
  },
  status: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  customer: {
    fontSize: 14,
    marginBottom: 5,
    color: '#333333',
  },
  address: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 19,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 12,
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 10,
  },
  foodName: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  foodPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  payment: {
    fontSize: 13,
    color: '#666666',
  },
  total: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#E84C3D',
  },
  date: {
    fontSize: 12,
    color: '#888888',
    marginTop: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  empty: {
    textAlign: 'center',
    marginTop: 60,
    color: '#888888',
    fontSize: 15,
  },
});
