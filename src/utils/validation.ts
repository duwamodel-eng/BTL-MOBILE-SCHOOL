// ===============================
// HỌ TÊN
// ===============================

export const normalizeName = (value: string): string =>
  value.normalize('NFC').trim().replace(/\s+/g, ' ');

export const validateName = (value: string): boolean => {
  const name = normalizeName(value);

  if (name.length < 2 || name.length > 60) return false;

  // Ít nhất 2 từ, chỉ chứa chữ cái và dấu phân cách tên.
  return /^[\p{L}]+(?:[ '-][\p{L}]+)+$/u.test(name);
};


// ===============================
// EMAIL
// ===============================

export const normalizeEmail = (value: string): string =>
  value.trim().toLowerCase();

export const validateEmail = (value: string): boolean => {
  const email = normalizeEmail(value);

  if (email.length > 254 || email.includes('..')) return false;

  // Kiểm tra cấu trúc email và tên miền.
  const emailRegex =
    /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  if (!emailRegex.test(email)) return false;

  const domain = email.split('@')[1];

  // Danh sách đuôi tên miền được ứng dụng chấp nhận.
  const allowedExtensions = [
    // Phổ biến tại Việt Nam
    'com',
    'vn',
    'com.vn',
    'net',
    'net.vn',
    'org',
    'org.vn',
    'edu',
    'edu.vn',
    'gov',
    'gov.vn',
    'info',
    'biz',

    // Các đuôi quốc tế thông dụng
    'co',
    'co.uk',
    'me',
    'io',
    'ai',
    'app',
    'dev',
    'tech',
    'online',
    'cloud',
    'xyz',
    'site',
    'shop',
    'pro',
    'us',
    'uk',
    'de',
    'jp',
    'fr',
    'au',
    'ca',
    'sg',
    'kr',
    'in',
  ];

  // Chỉ chấp nhận tên miền kết thúc bằng đuôi trong danh sách.
  return allowedExtensions.some(extension =>
    domain.endsWith(`.${extension}`)
  );
};


// ===============================
// SỐ ĐIỆN THOẠI VIỆT NAM
// ===============================

export const normalizePhone = (value: string): string =>
  value.trim();

export const validatePhone = (value: string): boolean => {
  const phone = normalizePhone(value);

  // Số di động Việt Nam gồm 10 chữ số.
  return /^0(?:3[2-9]|5[25689]|7[0-9]|8[1-9]|9[0-9])\d{7}$/.test(phone);
};


// ===============================
// ĐỊA CHỈ
// ===============================

export const validateAddress = (value: string): boolean =>
  value.trim().length >= 1 &&
  value.trim().length <= 200;


// ===============================
// MẬT KHẨU
// ===============================

export const validatePassword = (value: string): boolean =>
  value.length >= 6 &&
  value.length <= 64 &&
  value.trim().length > 0;