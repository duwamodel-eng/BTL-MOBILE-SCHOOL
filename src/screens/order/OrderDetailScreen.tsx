import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store';
import { addToCart } from '../../redux/slices/cartSlice';
import { getFoods } from '../../services/foodService';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import {
  RouteProp,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';

import { Order } from '../../types/Order';
import { cancelOrder, getOrderById } from '../../services/orderService';

type OrderDetailRoute = RouteProp<
  { OrderDetail: { order: Order } },
  'OrderDetail'
>;

const steps = [
  {
    status: 'Pending',
    title: 'Đã đặt hàng',
    description: 'Đơn hàng đang chờ xác nhận',
  },
  {
    status: 'Confirmed',
    title: 'Đã xác nhận',
    description: 'Nhà hàng đã xác nhận đơn',
  },
  {
    status: 'Preparing',
    title: 'Đang chuẩn bị',
    description: 'Món ăn đang được chuẩn bị',
  },
  {
    status: 'Delivering',
    title: 'Đang giao hàng',
    description: 'Shipper đang giao đơn hàng',
  },
  {
    status: 'Completed',
    title: 'Đã hoàn thành',
    description: 'Đơn hàng đã được giao thành công',
  },
];

export default function OrderDetailScreen() {

  const dispatch = useDispatch<AppDispatch>();

const handleReorder = async () => {
  try {
    const allFoods = await getFoods();
    let addedCount = 0;

    foods.forEach((item) => {
      const matchedFood = allFoods.find((f) => f.id === item.foodId && f.isAvailable);
      if (matchedFood) {
        for (let i = 0; i < item.quantity; i++) {
          dispatch(addToCart(matchedFood));
        }
        addedCount += item.quantity;
      }
    });

    if (addedCount === 0) {
      Alert.alert('Thông báo', 'Các món trong đơn này hiện đã tạm hết hàng!');
      return;
    }

    Alert.alert(
      'Đã thêm vào giỏ!',
      `Đã đưa ${addedCount} món từ đơn cũ vào Giỏ hàng để bạn đặt lại.`
    );
  } catch {
    Alert.alert('Lỗi', 'Không thể tải thông tin món để đặt lại.');
  }
};

  const route = useRoute<OrderDetailRoute>();

  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [order, setOrder] = useState(route.params.order);
  const [cancelling, setCancelling] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadOrder = async () => {
        try {
          const latestOrder = await getOrderById(order.id);
          setOrder(latestOrder);
        } catch (error) {
          console.log('Không thể tải chi tiết đơn hàng:', error);
        }
      };

      loadOrder();
    }, [order.id])
  );

  let foods: {
    foodId: string;
    name: string;
    quantity: number;
    price: number;
  }[] = [];

  try {
    foods = JSON.parse(order.itemsJson);
  } catch {
    foods = [];
  }

  const currentStep = steps.findIndex(
    (step) => step.status === order.status
  );

  const cancelled = order.status === 'Cancelled';
  const unknownStatus = currentStep === -1 && !cancelled;

  // Chỉ cho phép hủy khi đơn hàng đang ở trạng thái Pending (chưa xác nhận)
  const canCancel = order.status === 'Pending';

  const handleCancelOrder = () => {
    if (!canCancel || cancelling) return;

    Alert.alert(
      'Xác nhận hủy đơn',
      'Bạn có chắc chắn muốn hủy đơn hàng này không?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy đơn',
          style: 'destructive',
          onPress: async () => {
            try {
              setCancelling(true);
              const updatedOrder = await cancelOrder(order.id);
              setOrder(updatedOrder);
              Alert.alert('Thành công', 'Đơn hàng của bạn đã được hủy.');
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể hủy đơn hàng lúc này. Vui lòng thử lại!');
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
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
          {
            maxWidth: isTablet ? 750 : undefined,
            width: '100%',
            alignSelf: 'center',
            paddingHorizontal: isTablet ? 30 : 16,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >

        {/* Thông tin đơn hàng */}
        <View style={styles.card}>
          <Text style={styles.orderId}>
            Mã đơn hàng: #{order.id || 'N/A'}
          </Text>

          <Text style={styles.info}>
            Người nhận: {order.customerName}
          </Text>

          <Text style={styles.info}>
            Số điện thoại: {order.phone}
          </Text>

          <Text style={styles.info}>
            Địa chỉ: {order.address}
          </Text>

          <Text style={styles.info}>
            Thanh toán: {order.paymentMethod}
          </Text>

          <Text style={styles.info}>
            Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}
          </Text>
        </View>

        {/* Danh sách món ăn */}
        <Text style={styles.heading}>
          Các món đã đặt
        </Text>

        <View style={styles.card}>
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

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tạm tính</Text>
            <Text style={styles.foodPrice}>
              {Number(order.subtotal ?? order.total + (order.discount ?? 0))
                .toLocaleString('vi-VN')}đ
            </Text>
          </View>

          {order.voucherCode ? (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>
                Voucher: {order.voucherCode}
              </Text>
              <Text style={styles.discountText}>
                -{Number(order.discount ?? 0).toLocaleString('vi-VN')}đ
              </Text>
            </View>
          ) : null}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng thanh toán</Text>
            <Text style={styles.total}>
              {Number(order.total).toLocaleString('vi-VN')}đ
            </Text>
          </View>
        </View>

        {/* Theo dõi đơn hàng */}
        <Text style={styles.heading}>
          Theo dõi đơn hàng
        </Text>

        {unknownStatus && (
          <Text style={styles.cancelled}>
            Trạng thái đơn hàng: {order.status}
          </Text>
        )}

        <View style={styles.card}>
          {cancelled ? (
            <Text style={styles.cancelled}>
              Đơn hàng đã bị hủy.
            </Text>
          ) : (
            steps.map((step, index) => {
              const completed = currentStep >= index;

              return (
                <View
                  key={step.status}
                  style={styles.stepRow}
                >
                  <View style={styles.timeline}>
                    <View
                      style={[
                        styles.dot,
                        completed && styles.activeDot,
                      ]}
                    />

                    {index !== steps.length - 1 && (
                      <View
                        style={[
                          styles.line,
                          currentStep > index && styles.activeLine,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.stepContent}>
                    <Text
                      style={[
                        styles.stepTitle,
                        completed && styles.activeText,
                      ]}
                    >
                      {step.title}
                    </Text>

                    <Text style={styles.description}>
                      {step.description}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Nút Hủy đơn hàng */}
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!canCancel || cancelling}
          onPress={handleCancelOrder}
          style={[
            styles.cancelButton,
            (!canCancel || cancelling) && styles.cancelButtonDisabled,
          ]}
        >
          <Text
            style={[
              styles.cancelButtonText,
              (!canCancel || cancelling) && styles.cancelButtonTextDisabled,
            ]}
          >
            {cancelling
              ? 'Đang hủy đơn...'
              : cancelled
              ? 'Đơn hàng đã hủy'
              : 'Hủy đơn hàng'}
          </Text>
        </TouchableOpacity>

        {(cancelled || order.status === 'Completed') && (
       <TouchableOpacity
         activeOpacity={0.8}
         onPress={handleReorder}
         style={[styles.cancelButton, { marginTop: 12, backgroundColor: '#2E9D50' }]}
       >
         <Text style={styles.cancelButtonText}>
           🔄 Đặt lại đơn này
         </Text>
       </TouchableOpacity>
     )}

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
    paddingTop: 16,
    paddingBottom: 30,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#E84C3D',
    marginBottom: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#222222',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  orderId: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#222222',
  },
  info: {
    fontSize: 14,
    color: '#555555',
    marginBottom: 9,
    lineHeight: 21,
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  foodName: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  foodPrice: {
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'right',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 14,
    marginTop: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  totalLabel: {
    fontWeight: 'bold',
    fontSize: 15,
    color: '#222222',
  },
  total: {
    color: '#E84C3D',
    fontWeight: 'bold',
    fontSize: 17,
  },
  stepRow: {
    flexDirection: 'row',
    minHeight: 75,
  },
  timeline: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#CCCCCC',
  },
  activeDot: {
    backgroundColor: '#2E9D50',
  },
  line: {
    width: 3,
    flex: 1,
    backgroundColor: '#DDDDDD',
  },
  activeLine: {
    backgroundColor: '#2E9D50',
  },
  stepContent: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 15,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#999999',
  },
  activeText: {
    color: '#2E9D50',
  },
  description: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
    lineHeight: 18,
  },
  cancelled: {
    color: '#D32F2F',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 12,
  },
  discountText: {
    color: '#2E9D50',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cancelButton: {
    marginTop: 22,
    backgroundColor: '#E84C3D',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButtonTextDisabled: {
    color: '#777777',
  },
});