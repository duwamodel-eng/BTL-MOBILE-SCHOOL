import userApi from './userApi';
import { User } from '../types/User';

import {
  normalizeEmail,
  normalizeName,
  normalizePhone,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from '../utils/validation';

let currentUser: User | null = null;

// Lấy danh sách tài khoản từ MockAPI
export const getUsers = async (): Promise<User[]> => {
  const response = await userApi.get<User[]>('/users');
  return response.data;
};

// Kiểm tra dữ liệu tài khoản
const validateUserData = (
  user: User,
  checkPassword: boolean
): void => {
  if (!validateName(user.name)) {
    throw new Error('Họ và tên không đúng định dạng.');
  }

  if (!validateEmail(user.email)) {
    throw new Error('Email không đúng định dạng.');
  }

  if (!validatePhone(user.phone)) {
    throw new Error('Số điện thoại không đúng định dạng Việt Nam.');
  }

  if (!validateAddress(user.address)) {
    throw new Error('Vui lòng nhập địa chỉ hợp lệ.');
  }

  if (checkPassword && !validatePassword(user.password || '')) {
    throw new Error('Mật khẩu phải có từ 6 đến 64 ký tự.');
  }
};

// Đăng ký tài khoản
export const registerUser = async (user: User): Promise<void> => {
  const cleanUser: User = {
    ...user,
    name: normalizeName(user.name),
    email: normalizeEmail(user.email),
    phone: normalizePhone(user.phone),
    address: user.address.trim(),
  };

  validateUserData(cleanUser, true);

  const users = await getUsers();

  // Kiểm tra số điện thoại trùng
  if (
    users.some(
      item => normalizePhone(item.phone || '') === cleanUser.phone
    )
  ) {
    throw new Error('Số điện thoại đã được đăng ký.');
  }

  // Kiểm tra email trùng
  if (
    users.some(
      item => normalizeEmail(item.email || '') === cleanUser.email
    )
  ) {
    throw new Error('Email đã được đăng ký.');
  }

  await userApi.post('/users', {
    name: cleanUser.name,
    email: cleanUser.email,
    password: cleanUser.password,
    phone: cleanUser.phone,
    address: cleanUser.address,
  });
};

// Đăng nhập bằng email hoặc số điện thoại
export const loginUser = async (
  account: string,
  password: string
): Promise<User> => {
  const users = await getUsers();
  const value = account.trim().toLowerCase();

  const user = users.find(item => {
    const email = item.email?.toLowerCase() || '';

    const matched =
      email === value ||
      item.phone === account.trim();

    return matched && item.password === password;
  });

  if (!user) {
    throw new Error(
      'Email, số điện thoại hoặc mật khẩu không chính xác.'
    );
  }

  currentUser = user;
  return user;
};

// Lấy tài khoản hiện tại
export const getCurrentUser = async (): Promise<User | null> => {
  return currentUser;
};

// Đăng xuất
export const logoutUser = async (): Promise<void> => {
  currentUser = null;
};

// Cập nhật hồ sơ
export const updateUser = async (
  updatedUser: User
): Promise<void> => {
  if (!updatedUser.id) {
    throw new Error('Không tìm thấy mã tài khoản cần cập nhật.');
  }

  const cleanUser: User = {
    ...updatedUser,
    name: normalizeName(updatedUser.name),
    email: normalizeEmail(updatedUser.email),
    phone: normalizePhone(updatedUser.phone),
    address: updatedUser.address.trim(),
  };

  validateUserData(cleanUser, false);

  const users = await getUsers();

  // Kiểm tra email trùng với tài khoản khác
  if (
    users.some(
      item =>
        item.id !== cleanUser.id &&
        normalizeEmail(item.email || '') === cleanUser.email
    )
  ) {
    throw new Error('Email đã được tài khoản khác sử dụng.');
  }

  // Kiểm tra số điện thoại trùng với tài khoản khác
  if (
    users.some(
      item =>
        item.id !== cleanUser.id &&
        normalizePhone(item.phone || '') === cleanUser.phone
    )
  ) {
    throw new Error('Số điện thoại đã được tài khoản khác sử dụng.');
  }

  const response = await userApi.patch<User>(
    `/users/${cleanUser.id}`,
    {
      name: cleanUser.name,
      email: cleanUser.email,
      phone: cleanUser.phone,
      address: cleanUser.address,
    }
  );

  currentUser = {
    ...response.data,
    password: updatedUser.password,
  };
};