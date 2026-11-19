
import React, { useState } from 'react';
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
import { loginUser } from '../../services/userService';

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const isTablet = width >= 700;

  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!account.trim() || !password.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập tài khoản và mật khẩu.');
      return;
    }

    try {
      setLoading(true);

      await loginUser(account, password);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } catch (error: any) {
      Alert.alert(
        'Đăng nhập thất bại',
        error?.response?.data?.message ||
        error?.message ||
        'Đã xảy ra lỗi khi đăng nhập.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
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
              Đặt món ngon – Giao tận nơi
            </Text>

            <Text style={styles.title}>Đăng nhập</Text>

            <Text style={styles.label}>Email hoặc số điện thoại</Text>

            <TextInput
              style={styles.input}
              placeholder="Nhập email hoặc số điện thoại"
              placeholderTextColor="#999999"
              autoCapitalize="none"
              value={account}
              onChangeText={setAccount}
              editable={!loading}
            />

            <Text style={styles.label}>Mật khẩu</Text>

            <TextInput
              style={styles.input}
              placeholder="Nhập mật khẩu"
              placeholderTextColor="#999999"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />

            <TouchableOpacity
              style={[
                styles.button,
                loading && styles.buttonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  ĐĂNG NHẬP
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
            >
              <Text style={styles.link}>
                Chưa có tài khoản? Đăng ký ngay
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
