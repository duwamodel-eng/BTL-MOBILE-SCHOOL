
import { Food } from '../types/Food';

type Intent =
  | 'GREETING'
  | 'SEARCH_FOOD'
  | 'FILTER_PRICE'
  | 'TOP_SELLING'
  | 'LOW_SELLING'
  | 'TOP_RATED'
  | 'LOW_RATED'
  | 'HIGH_PRICE'
  | 'LOW_PRICE'
  | 'AVAILABLE'
  | 'UNAVAILABLE'
  | 'RECOMMEND'
  | 'UNKNOWN';

export interface ChatContext {
  budget: number | null;
  keyword: string;
}

export interface ChatbotResult {
  answer: string;
  foods: Food[];
  intent: Intent;
  context: ChatContext;
}

const EMPTY_CONTEXT: ChatContext = {
  budget: null,
  keyword: '',
};

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasPhrase = (text: string, phrases: string[]): boolean =>
  phrases.some((phrase) => {
    const normalizedPhrase = normalize(phrase);
    return ` ${text} `.includes(` ${normalizedPhrase} `);
  });

const tokenize = (text: string): string[] =>
  normalize(text)
    .split(' ')
    .filter((word) => word.length > 1);

// --------------------------------------------------
// 1. NHẬN DIỆN Ý ĐỊNH CÂU HỎI
// --------------------------------------------------

function classifyIntent(message: string): Intent {
  const text = normalize(message);

  if (!text) return 'UNKNOWN';

  // Chào hỏi
  if (
    /^(xin chao|chao|hello|hi|hey|alo|ban oi|tro ly oi)( |$)/.test(text)
  ) {
    return 'GREETING';
  }

  // Thống kê bán ít nhất
  if (
    hasPhrase(text, [
      'ban it nhat',
      'it nguoi mua nhat',
      'luot ban thap nhat',
      'co luot mua thap nhat',
      'mon it nguoi mua',
      'mon ban cham nhat',
    ])
  ) {
    return 'LOW_SELLING';
  }

  // Thống kê bán chạy nhất
  if (
    hasPhrase(text, [
      'ban chay nhat',
      'ban nhieu nhat',
      'mua nhieu nhat',
      'duoc mua nhieu nhat',
      'nhieu nguoi mua nhat',
      'mon hot nhat',
      'mon pho bien nhat',
      'mon duoc dat nhieu nhat',
    ])
  ) {
    return 'TOP_SELLING';
  }

  // Đánh giá thấp nhất
  if (
    hasPhrase(text, [
      'danh gia thap nhat',
      'rating thap nhat',
      'it sao nhat',
      'diem thap nhat',
      'danh gia te nhat',
      'mon te nhat',
      'mon bi danh gia thap',
      'mon nao do nhat',
    ])
  ) {
    return 'LOW_RATED';
  }

  // Đánh giá cao nhất
  if (
    hasPhrase(text, [
      'danh gia cao nhat',
      'rating cao nhat',
      'nhieu sao nhat',
      'diem cao nhat',
      'duoc danh gia tot nhat',
      'duoc yeu thich nhat',
      'mon ngon nhat',
      'mon tot nhat',
    ])
  ) {
    return 'TOP_RATED';
  }

  // Giá rẻ nhất
  if (
    hasPhrase(text, [
      're nhat',
      'gia thap nhat',
      'gia thap',
      'mon gia mem nhat',
      'mon re tien nhat',
    ])
  ) {
    return 'LOW_PRICE';
  }

  // Giá đắt nhất
  if (
    hasPhrase(text, [
      'dat nhat',
      'gia cao nhat',
      'gia cao',
      'mon dat tien nhat',
    ])
  ) {
    return 'HIGH_PRICE';
  }

  // Món còn hàng
  if (
    hasPhrase(text, [
      'mon con hang',
      'mon dang ban',
      'mon co san',
      'mon co the dat',
    ])
  ) {
    return 'AVAILABLE';
  }

  // Món hết hàng
  if (
    hasPhrase(text, [
      'mon het hang',
      'mon khong con hang',
      'mon tam het',
      'mon ngung ban',
    ])
  ) {
    return 'UNAVAILABLE';
  }

  // Lọc giá theo ngân sách hoặc khoảng giá
  if (
    /\b(duoi|nho hon|thap hon|toi da|khong qua|tren|lon hon|cao hon|tu|trong khoang|khoang|tam gia|ngan sach)\b/.test(text) &&
    /\d/.test(text)
  ) {
    return 'FILTER_PRICE';
  }

  // Tư vấn, gợi ý
  if (
    hasPhrase(text, [
      'goi y',
      'nen an gi',
      'hom nay an gi',
      'tu van',
      'ban goi y',
      'chon mon',
      'muon an gi',
      'an mon gi',
      'mon nao ngon',
    ])
  ) {
    return 'RECOMMEND';
  }

  // Những câu tìm món thông thường
  if (
    hasPhrase(text, [
      'tim mon',
      'co mon',
      'muon an',
      'toi muon an',
      'mon nao co',
      'tim kiem',
      'cho toi mon',
    ])
  ) {
    return 'SEARCH_FOOD';
  }

  return 'UNKNOWN';
}

// --------------------------------------------------
// 2. ĐỌC GIÁ TIỀN
// Hỗ trợ: 50k, 50 nghìn, 50.000đ, 50000 đồng
// --------------------------------------------------

function extractMoneyValues(message: string): number[] {
  const text = normalize(message);

  const regex =
    /(\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|dong|d)?\b/g;

  const values: number[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawNumber = match[1];
    const unit = match[2] || '';

    let value: number;

    if (rawNumber.includes('.') || rawNumber.includes(',')) {
      // Ví dụ 50.000 hoặc 50,000 là 50 nghìn.
      const parts = rawNumber.split(/[.,]/);

      if (parts[1]?.length === 3) {
        value = Number(parts.join(''));
      } else {
        value = Number(rawNumber.replace(',', '.'));
        if (['k', 'nghin', 'ngan'].includes(unit)) {
          value *= 1000;
        }
      }
    } else {
      value = Number(rawNumber);

      if (['k', 'nghin', 'ngan'].includes(unit)) {
        value *= 1000;
      }
    }

    if (Number.isFinite(value) && value > 0) {
      values.push(value);
    }
  }

  return values;
}

// --------------------------------------------------
// 3. ĐỌC TỪ KHÓA MÓN ĂN TỪ DỮ LIỆU THỰC TẾ
// Không tìm từ khóa ngắn kiểu "chay" trong "bán chạy"
// --------------------------------------------------

function getFoodKeyword(
  message: string,
  foods: Food[]
): string {
  const text = normalize(message);

  const candidates = foods
    .flatMap((food) => [
      food.name,
      food.category,
    ])
    .filter(Boolean)
    .map((value) => normalize(value))
    .filter((value, index, array) => array.indexOf(value) === index)
    .sort((a, b) => b.length - a.length);

  for (const candidate of candidates) {
    if (` ${text} `.includes(` ${candidate} `)) {
      return candidate;
    }
  }

  const commonKeywords = [
    'hai san',
    'ga ran',
    'thit ga',
    'thit bo',
    'thit heo',
    'pizza',
    'burger',
    'ga',
    'bo',
    'heo',
    'lon',
    'vit',
    'ca',
    'tom',
    'muc',
    'bun',
    'pho',
    'mi',
    'com',
  ];

  for (const keyword of commonKeywords) {
    if (` ${text} `.includes(` ${keyword} `)) {
      return keyword;
    }
  }

  return '';
}

// --------------------------------------------------
// 4. KIỂM TRA CÂU HỎI TIẾP NỐI
// --------------------------------------------------

function isFollowUp(message: string): boolean {
  const text = normalize(message);

  return hasPhrase(text, [
    'con mon nao',
    'con mon khac',
    'mon khac',
    'loai khac',
    'them mon',
    'co mon nao nua',
    'vay con',
    'the con',
    'trong muc gia do',
    'voi gia do',
    'nhung mon khac',
  ]);
}

// --------------------------------------------------
// 5. LỌC THEO KHOẢNG GIÁ
// --------------------------------------------------

function filterByPrice(
  foods: Food[],
  message: string
): Food[] {
  const text = normalize(message);
  const values = extractMoneyValues(message);

  if (values.length === 0) return foods;

  const first = values[0];
  const second = values[1];

  if (
    text.includes('tu ') ||
    text.includes('trong khoang') ||
    text.includes('khoang')
  ) {
    if (second !== undefined) {
      const min = Math.min(first, second);
      const max = Math.max(first, second);

      return foods.filter(
        (food) =>
          Number(food.price) >= min &&
          Number(food.price) <= max
      );
    }
  }

  if (
    text.includes('tren ') ||
    text.includes('lon hon') ||
    text.includes('cao hon')
  ) {
    return foods.filter((food) => Number(food.price) >= first);
  }

  // Mặc định là dưới hoặc bằng ngân sách.
  return foods.filter((food) => Number(food.price) <= first);
}

// --------------------------------------------------
// 6. HÀM TRẢ LỜI CHÍNH
// --------------------------------------------------

export function getChatbotResponse(
  message: string,
  foods: Food[],
  previousContext: ChatContext = EMPTY_CONTEXT
): ChatbotResult {
  const detectedIntent = classifyIntent(message);
  const followUp = isFollowUp(message);

  const keywordInMessage = getFoodKeyword(message, foods);

  // Nếu không nhận diện được ý định nhưng tìm thấy tên món,
  // tự động chuyển sang tìm kiếm món ăn.
  const intent =
    detectedIntent === 'UNKNOWN' && keywordInMessage
      ? 'SEARCH_FOOD'
      : detectedIntent;
  const moneyValues = extractMoneyValues(message);

  const emptyResult = (
    answer: string,
    currentIntent: Intent = intent
  ): ChatbotResult => ({
    intent: currentIntent,
    foods: [],
    answer,
    context: EMPTY_CONTEXT,
  });

  if (intent === 'GREETING') {
    return emptyResult(
      'Xin chào! Mình là trợ lý IUHFood. Bạn có thể hỏi về món ăn, giá tiền, đánh giá hoặc món bán chạy nhé!'
    );
  }

  // Tạo danh sách mới, không sửa dữ liệu gốc.
  const allFoods = [...foods];

  // Thống kê dùng toàn bộ món đang được phép bán.
  const availableFoods = allFoods.filter(
    (food) => food.isAvailable
  );

  // Bán chạy nhất.
  if (intent === 'TOP_SELLING') {
    const result = [...availableFoods].sort(
      (a, b) => Number(b.sold) - Number(a.sold)
    );

    return {
      intent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món bán chạy nhất tại IUHFood:',
      context: EMPTY_CONTEXT,
    };
  }

  // Bán ít nhất.
  if (intent === 'LOW_SELLING') {
    const result = [...availableFoods].sort(
      (a, b) => Number(a.sold) - Number(b.sold)
    );

    return {
      intent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có lượt bán thấp nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  // Đánh giá cao nhất.
  if (intent === 'TOP_RATED') {
    const result = [...availableFoods].sort(
      (a, b) => Number(b.rating) - Number(a.rating)
    );

    return {
      intent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món được đánh giá cao nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  // Đánh giá thấp nhất.
  if (intent === 'LOW_RATED') {
    const result = [...availableFoods].sort(
      (a, b) => Number(a.rating) - Number(b.rating)
    );

    return {
      intent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có đánh giá thấp nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  // Giá cao nhất.
  if (intent === 'HIGH_PRICE') {
    const result = [...availableFoods].sort(
      (a, b) => Number(b.price) - Number(a.price)
    );

    return {
      intent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có giá cao nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  // Giá thấp nhất.
  if (intent === 'LOW_PRICE') {
    const result = [...availableFoods].sort(
      (a, b) => Number(a.price) - Number(b.price)
    );

    return {
      intent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có giá thấp nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  // Tình trạng món ăn.
  if (intent === 'AVAILABLE') {
    return {
      intent,
      foods: availableFoods.slice(0, 5),
      answer: 'Đây là những món hiện đang có thể đặt:',
      context: EMPTY_CONTEXT,
    };
  }

  if (intent === 'UNAVAILABLE') {
    const unavailableFoods = allFoods.filter(
      (food) => !food.isAvailable
    );

    return {
      intent,
      foods: unavailableFoods.slice(0, 5),
      answer: 'Đây là những món hiện đang hết hàng hoặc tạm ngừng bán:',
      context: EMPTY_CONTEXT,
    };
  }

  // Xác định điều kiện câu hỏi hiện tại.
  const budget =
    moneyValues.length > 0
      ? moneyValues[0]
      : followUp
        ? previousContext.budget
        : null;

  const keyword =
    keywordInMessage ||
    (followUp ? previousContext.keyword : '');

  let results = [...availableFoods];

  // Lọc giá.
  if (intent === 'FILTER_PRICE') {
    results = filterByPrice(results, message);
  } else if (followUp && budget !== null) {
    results = results.filter(
      (food) => Number(food.price) <= budget
    );
  }

  // Lọc tên món hoặc danh mục.
  if (keyword) {
    results = results.filter((food) => {
      const foodText = normalize(
        `${food.name} ${food.description} ${food.category}`
      );

      return foodText.includes(keyword);
    });
  }

  // Sắp xếp món phù hợp theo rating.
  results.sort(
    (a, b) => Number(b.rating) - Number(a.rating)
  );

  // Lưu ngữ cảnh chỉ khi có điều kiện tìm kiếm.
  const context: ChatContext = {
    budget:
      intent === 'FILTER_PRICE' || (followUp && budget !== null)
        ? budget
        : null,
    keyword:
      keyword !== '' &&
        (intent === 'SEARCH_FOOD' || followUp)
        ? keyword
        : '',
  };

  if (results.length === 0) {
    return {
      intent,
      foods: [],
      answer:
        'Mình chưa tìm thấy món phù hợp. Bạn thử thay đổi từ khóa hoặc ngân sách nhé!',
      context,
    };
  }

  let answer = 'Mình gợi ý bạn tham khảo những món sau nhé:';

  if (intent === 'FILTER_PRICE') {
    answer =
      `Mình tìm được các món phù hợp với mức giá bạn yêu cầu:`;
  } else if (keyword) {
    answer = `Đây là những món phù hợp với từ khóa "${keyword}":`;
  } else if (intent === 'RECOMMEND') {
    answer = 'Dựa trên đánh giá của khách hàng, mình gợi ý các món sau:';
  } else if (intent === 'UNKNOWN') {
    answer =
      'Mình chưa hiểu rõ yêu cầu. Bạn có thể hỏi về món ăn, giá, lượt bán hoặc đánh giá nhé!';
  }

  return {
    intent,
    foods: results.slice(0, 5),
    answer,
    context,
  };
}
