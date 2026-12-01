
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { registerUser } from '../../services/userService';
import {
  normalizeEmail,
  normalizeName,
  normalizePhone,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from '../../utils/validation';
export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  const scrollViewRef = useRef<any>(null);
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const cleanName = normalizeName(name);
    const cleanEmail = normalizeEmail(email);
    const cleanPhone = normalizePhone(phone);
    const cleanAddress = address.trim();

    if (!cleanName || !cleanEmail || !password || !cleanPhone || !cleanAddress) {
      Alert.alert(
        'Thông báo',
        'Vui lòng nhập đầy đủ họ tên, email, mật khẩu, số điện thoại và địa chỉ.'
      );
      return;
    }

    if (!validateName(cleanName)) {
      Alert.alert(
        'Họ tên không hợp lệ',
        'Họ tên phải có ít nhất 2 từ và chỉ chứa chữ cái hợp lệ.'
      );
      return;
    }

    if (!validateEmail(cleanEmail)) {
      Alert.alert(
        'Email không hợp lệ',
        'Vui lòng nhập email đúng định dạng, ví dụ: ten@gmail.com.'
      );
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert(
        'Mật khẩu không hợp lệ',
        'Mật khẩu phải có từ 6 đến 64 ký tự và không được chỉ chứa khoảng trắng.'
      );
      return;
    }

    if (!validatePhone(cleanPhone)) {
      Alert.alert(
        'Số điện thoại không hợp lệ',
        'Vui lòng nhập số di động Việt Nam gồm 10 chữ số và có đầu số hợp lệ.'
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
      setLoading(true);

      await registerUser({
        id: '',
        name: cleanName,
        email: cleanEmail,
        password,
        phone: cleanPhone,
        address: cleanAddress,
      });

      Alert.alert('Thành công', 'Đăng ký tài khoản thành công!', [
        {
          text: 'Đăng nhập',
          onPress: () => navigation.navigate('Login'),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Đăng ký thất bại',
        error?.response?.data?.message ||
        error?.message ||
        'Đã xảy ra lỗi khi đăng ký.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.form,
              { maxWidth: isTablet ? 460 : 480 },
            ]}
          >
            <Text style={styles.logo}>IUHFood</Text>

            <Text style={styles.subtitle}>
              Tạo tài khoản để bắt đầu đặt món
            </Text>

            <Text style={styles.title}>Tạo tài khoản</Text>

            <Text style={styles.label}>Họ và tên</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập họ và tên"
              placeholderTextColor="#999999"
              value={name}
              onChangeText={setName}
              maxLength={60}
              editable={!loading}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập email"
              placeholderTextColor="#999999"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={254}
              value={email}
              onChangeText={setEmail}
              editable={!loading}
            />

            <Text style={styles.label}>Mật khẩu</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập mật khẩu (6–64 ký tự)"
              placeholderTextColor="#999999"
              secureTextEntry
              maxLength={64}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />
            <Text style={styles.label}>Địa chỉ</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập địa chỉ giao hàng"
              placeholderTextColor="#999999"
              value={address}
              onChangeText={setAddress}
              onFocus={() => setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 150)}
              editable={!loading}
            />
            <Text style={styles.label}>Số điện thoại</Text>

            <TextInput
              style={styles.input}
              placeholder="Nhập số điện thoại"
              placeholderTextColor="#999999"
              keyboardType="phone-pad"
              maxLength={10}
              value={phone}
              onChangeText={(value) => setPhone(value.replace(/\D/g, ''))}
              onFocus={() => setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 150)}
              editable={!loading}
            />

            <TouchableOpacity
              style={[
                styles.button,
                loading && styles.buttonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  ĐĂNG KÝ
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              disabled={loading}
            >
              <Text style={styles.link}>
                Đã có tài khoản? Đăng nhập
              </Text>
            </TouchableOpacity>
          </View>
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
  keyboard: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  form: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 16,
    elevation: 3,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#E84C3D',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginTop: 6,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#222222',
    textAlign: 'center',
    marginVertical: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444444',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F8F8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    color: '#222222',
    fontSize: 15,
  },
  button: {
    backgroundColor: '#E84C3D',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  link: {
    textAlign: 'center',
    color: '#E84C3D',
    marginTop: 22,
    fontSize: 14,
  },
});
