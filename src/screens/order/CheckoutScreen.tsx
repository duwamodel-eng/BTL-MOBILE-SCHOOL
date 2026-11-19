
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

import { RootState, AppDispatch } from '../../redux/store';
import { clearCart } from '../../redux/slices/cartSlice';
import { createOrder } from '../../services/orderService';
import { getCurrentUser } from '../../services/userService';

import {
  VOUCHERS,
  Voucher,
  calculateDiscount,
} from '../../constants/vouchers';

export default function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch<AppDispatch>();

  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const cartItems = useSelector(
    (state: RootState) => state.cart.items
  );

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  useEffect(() => {
    const loadUserInfo = async () => {
      const user = await getCurrentUser();

      if (user) {
        setCustomerName(user.name);
        setPhone(user.phone);
        setAddress(user.address || '');
      }
    };

    loadUserInfo();
  }, []);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.food.price * item.quantity,
    0
  );

  const discount = selectedVoucher
    ? calculateDiscount(subtotal, selectedVoucher)
    : 0;

  const total = subtotal - discount;

  const handleSelectVoucher = (voucher: Voucher) => {
    if (selectedVoucher?.code === voucher.code) {
      setSelectedVoucher(null);
      return;
    }

    if (subtotal < voucher.minOrder) {
      Alert.alert(
        'Chưa đủ điều kiện',
        `Đơn hàng phải từ ${voucher.minOrder.toLocaleString('vi-VN')}đ để sử dụng voucher này.`
      );
      return;
    }

    setSelectedVoucher(voucher);
  };

  const handleOrder = async () => {
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin.');
      return;
    }

    if (!/^0\d{9}$/.test(phone.trim())) {
      Alert.alert(
        'Thông báo',
        'Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.'
      );
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Thông báo', 'Giỏ hàng đang trống.');
      return;
    }

    try {
      setLoading(true);

      const currentUser = await getCurrentUser();

      if (!currentUser) {
        Alert.alert('Thông báo', 'Vui lòng đăng nhập lại.');
        return;
      }

      const orderData = {
        userId: currentUser.id,
        customerName: customerName.trim(),
        phone: phone.trim(),

        itemsJson: JSON.stringify(
          cartItems.map((item) => ({
            foodId: item.food.id,
            name: item.food.name,
            quantity: item.quantity,
            price: item.food.price,
          }))
        ),

        subtotal,
        voucherCode: selectedVoucher?.code || '',
        discount,
        total,

        address: address.trim(),
        paymentMethod: 'COD',
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };

      const result = await createOrder(orderData);

      dispatch(clearCart());

      Alert.alert(
        'Đặt hàng thành công',
        `Mã đơn hàng: ${result.id}\n` +
        `Tạm tính: ${subtotal.toLocaleString('vi-VN')}đ\n` +
        `Giảm giá: ${discount.toLocaleString('vi-VN')}đ\n` +
        `Tổng thanh toán: ${total.toLocaleString('vi-VN')}đ`,
        [
          {
            text: 'Hoàn tất',
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đặt hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              maxWidth: isTablet ? 650 : undefined,
              width: '100%',
              alignSelf: 'center',
              paddingHorizontal: isTablet ? 30 : 18,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Thông tin giao hàng</Text>

          <Text style={styles.label}>Họ và tên người nhận</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập họ và tên"
            value={customerName}
            onChangeText={setCustomerName}
            editable={!loading}
          />

          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập số điện thoại"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={10}
            editable={!loading}
          />

          <Text style={styles.label}>Địa chỉ giao hàng</Text>
          <TextInput
            style={[styles.input, styles.address]}
            placeholder="Nhập địa chỉ nhận hàng"
            value={address}
            onChangeText={setAddress}
            multiline
            editable={!loading}
          />

          <Text style={styles.label}>Phương thức thanh toán</Text>
          <View style={styles.payment}>
            <Text style={styles.paymentText}>
              💵 Thanh toán khi nhận hàng (COD)
            </Text>
          </View>

          {/* Chọn voucher */}
          <Text style={styles.label}>Ưu đãi dành cho bạn</Text>

          {VOUCHERS.map((voucher) => {
            const eligible = subtotal >= voucher.minOrder;
            const selected = selectedVoucher?.code === voucher.code;

            return (
              <TouchableOpacity
                key={voucher.code}
                style={[
                  styles.voucherCard,
                  selected && styles.selectedVoucher,
                  !eligible && styles.ineligibleVoucher,
                ]}
                disabled={loading}
                onPress={() => handleSelectVoucher(voucher)}
                activeOpacity={0.8}
              >
                <View style={styles.voucherInfo}>
                  <Text style={styles.voucherCode}>
                    {voucher.code}
                  </Text>
                  <Text style={styles.voucherTitle}>
                    {voucher.title}
                  </Text>
                  <Text style={styles.voucherDescription}>
                    {voucher.description}
                  </Text>
                  <Text style={styles.voucherCondition}>
                    Đơn tối thiểu {voucher.minOrder.toLocaleString('vi-VN')}đ
                  </Text>
                </View>

                <View style={styles.voucherAction}>
                  <Text
                    style={[
                      styles.voucherActionText,
                      !eligible && styles.disabledText,
                    ]}
                  >
                    {selected
                      ? 'Đang chọn ✓'
                      : eligible
                        ? 'Chọn'
                        : 'Chưa đủ'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* Danh sách món */}
          <Text style={styles.label}>Thông tin đơn hàng</Text>

          {cartItems.map((item) => (
            <View key={item.food.id} style={styles.itemRow}>
              <Text style={styles.itemName}>
                {item.food.name} x {item.quantity}
              </Text>
              <Text style={styles.itemPrice}>
                {(item.food.price * item.quantity).toLocaleString('vi-VN')}đ
              </Text>
            </View>
          ))}

          {/* Tổng thanh toán */}
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tạm tính</Text>
              <Text style={styles.summaryValue}>
                {subtotal.toLocaleString('vi-VN')}đ
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Giảm giá {selectedVoucher ? `(${selectedVoucher.code})` : ''}
              </Text>
              <Text style={styles.discount}>
                -{discount.toLocaleString('vi-VN')}đ
              </Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng thanh toán</Text>
              <Text style={styles.total}>
                {total.toLocaleString('vi-VN')}đ
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.button,
              (loading || cartItems.length === 0) && styles.disabledButton,
            ]}
            onPress={handleOrder}
            disabled={loading || cartItems.length === 0}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                XÁC NHẬN ĐẶT HÀNG
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    paddingTop: 18,
    paddingBottom: 35,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#E84C3D',
    marginBottom: 10,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 8,
    color: '#333333',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    padding: 13,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  address: {
    height: 85,
    textAlignVertical: 'top',
  },
  payment: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 9,
  },
  paymentText: {
    fontSize: 14,
    color: '#333333',
  },
  voucherCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedVoucher: {
    borderColor: '#2E9D50',
    borderWidth: 2,
    backgroundColor: '#F0FFF4',
  },
  ineligibleVoucher: {
    opacity: 0.55,
  },
  voucherInfo: {
    flex: 1,
  },
  voucherCode: {
    color: '#E84C3D',
    fontWeight: 'bold',
    fontSize: 15,
  },
  voucherTitle: {
    color: '#222222',
    fontWeight: 'bold',
    marginTop: 4,
  },
  voucherDescription: {
    color: '#666666',
    fontSize: 12,
    marginTop: 3,
  },
  voucherCondition: {
    color: '#888888',
    fontSize: 11,
    marginTop: 4,
  },
  voucherAction: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#EEEEEE',
    borderRadius: 8,
    marginLeft: 10,
  },
  voucherActionText: {
    color: '#2E9D50',
    fontWeight: 'bold',
    fontSize: 12,
  },
  disabledText: {
    color: '#888888',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  itemPrice: {
    fontWeight: 'bold',
    marginLeft: 10,
    color: '#333333',
  },
  summary: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 18,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    color: '#555555',
    fontSize: 14,
  },
  summaryValue: {
    color: '#333333',
    fontSize: 14,
  },
  discount: {
    color: '#2E9D50',
    fontWeight: 'bold',
    fontSize: 14,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222222',
  },
  total: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#E84C3D',
  },
  button: {
    backgroundColor: '#E84C3D',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: '#AAAAAA',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
