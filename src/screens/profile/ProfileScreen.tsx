
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import {
  normalizeEmail,
  normalizeName,
  normalizePhone,
  validateAddress,
  validateEmail,
  validateName,
  validatePhone,
} from '../../utils/validation';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { User } from '../../types/User';
import {
  getCurrentUser,
  logoutUser,
  updateUser,
} from '../../services/userService';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();

  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [user, setUser] = useState<User | null>(null);
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        Alert.alert('Thông báo', 'Vui lòng đăng nhập lại.');
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
        return;
      }

      setUser(currentUser);
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      setAddress(currentUser.address || '');
    } catch {
      Alert.alert('Lỗi', 'Không thể tải thông tin tài khoản.');
    }
  };

  const handleSave = async () => {
    if (!user) return;

    const cleanName = normalizeName(name);
    const cleanEmail = normalizeEmail(email);
    const cleanPhone = normalizePhone(phone);
    const cleanAddress = address.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanAddress) {
      Alert.alert(
        'Thông báo',
        'Vui lòng nhập đầy đủ họ tên, email, số điện thoại và địa chỉ.'
      );
      return;
    }

    if (!validateName(cleanName)) {
      Alert.alert(
        'Họ tên không hợp lệ',
        'Họ tên phải có ít nhất 2 từ và đúng định dạng.'
      );
      return;
    }

    if (!validateEmail(cleanEmail)) {
      Alert.alert(
        'Email không hợp lệ',
        'Vui lòng nhập email đúng định dạng.'
      );
      return;
    }

    if (!validatePhone(cleanPhone)) {
      Alert.alert(
        'Số điện thoại không hợp lệ',
        'Số điện thoại phải gồm 10 chữ số và có đầu số di động Việt Nam hợp lệ.'
      );
      return;
    }

    if (!validateAddress(cleanAddress)) {
      Alert.alert(
        'Địa chỉ không hợp lệ',
        'Vui lòng nhập địa chỉ, tối đa 200 ký tự.'
      );
      return;
    }

    try {
      const updatedUser: User = {
        ...user,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        address: cleanAddress,
      };

      await updateUser(updatedUser);

      setUser(updatedUser);
      setName(cleanName);
      setEmail(cleanEmail);
      setPhone(cleanPhone);
      setAddress(cleanAddress);
      setEditing(false);

      Alert.alert(
        'Thành công',
        'Thông tin cá nhân đã được cập nhật.'
      );
    } catch (error: any) {
      Alert.alert(
        'Lỗi',
        error?.response?.data?.message ||
        error?.message ||
        'Không thể cập nhật thông tin.'
      );
    }
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setAddress(user?.address || '');
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: async () => {
            await logoutUser();

            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'bottom']}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            maxWidth: isTablet ? 650 : undefined,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Tài khoản của tôi</Text>

        {/* Thông tin tài khoản */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() || '?'}
            </Text>
          </View>

          <Text style={styles.name}>
            {user?.name || 'Chưa có thông tin'}
          </Text>

          <Text style={styles.phone}>
            {user?.phone || ''}
          </Text>
        </View>

        {/* Thông tin cá nhân */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>
            Thông tin cá nhân
          </Text>

          <Text style={styles.label}>Họ và tên</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            editable={editing}
            maxLength={60}
            placeholder="Nhập họ tên"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            editable={editing}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={254}
            placeholder="Nhập email"
          />

          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={(value) => setPhone(value.replace(/\D/g, ''))}
            editable={editing}
            keyboardType="phone-pad"
            maxLength={10}
            placeholder="Nhập số điện thoại"
          />

          <Text style={styles.label}>Địa chỉ</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            value={address}
            onChangeText={setAddress}
            editable={editing}
            multiline
            maxLength={200}
            placeholder="Nhập địa chỉ"
          />

          <Text style={styles.label}>Mã tài khoản</Text>
          <Text style={styles.userId}>
            {user?.id || '-'}
          </Text>

          {editing ? (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleCancel}
              >
                <Text style={styles.buttonText}>HỦY</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSave}
              >
                <Text style={styles.buttonText}>
                  LƯU THAY ĐỔI
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={() => setEditing(true)}
            >
              <Text style={styles.buttonText}>
                CHỈNH SỬA THÔNG TIN
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Đăng xuất */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.buttonText}>ĐĂNG XUẤT</Text>
        </TouchableOpacity>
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
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#E84C3D',
    marginBottom: 20,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 2,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#E84C3D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#222222',
  },
  phone: {
    color: '#777777',
    marginTop: 5,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#222222',
  },
  label: {
    fontSize: 13,
    color: '#777777',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    padding: 11,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    color: '#222222',
  },
  addressInput: {
    minHeight: 75,
    textAlignVertical: 'top',
  },
  userId: {
    paddingVertical: 10,
    color: '#555555',
  },
  logoutButton: {
    backgroundColor: '#D32F2F',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: '#E84C3D',
    marginTop: 20,
  },
  saveButton: {
    backgroundColor: '#E84C3D',
  },
  cancelButton: {
    backgroundColor: '#888888',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
