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

const STOP_WORDS = new Set([
  'toi', 'tui', 'minh', 'em', 'anh', 'chi', 'ban', 'ad', 'shop', 'oi',
  'muon', 'can', 'tim', 'kiem', 'cho', 'xem', 'hoi', 'goi', 'tu', 'van',
  'an', 'uong', 'mon', 'do', 'gi', 'nao', 'nay', 'hom', 'co', 'khong',
  'duoc', 'nhe', 'nha', 'a', 'ah', 'vay', 'thi', 'la', 'cua', 'voi',
  'va', 'hay', 'hoac', 'nhung', 'cac', 'cai', 'loai', 'phan', 'xuat',
]);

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

const tokenizeMeaningful = (text: string): string[] =>
  normalize(text)
    .split(' ')
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));

// --------------------------------------------------
// 1. NHẬN DIỆN Ý ĐỊNH CÂU HỎI
// --------------------------------------------------

function classifyIntent(message: string): Intent {
  const text = normalize(message);

  if (!text) return 'UNKNOWN';

  if (/^(xin chao|chao|hello|hi|hey|alo|ban oi|tro ly oi)( |$)/.test(text)) {
    return 'GREETING';
  }

  if (
    hasPhrase(text, [
      'ban it nhat', 'it nguoi mua nhat', 'luot ban thap nhat',
      'co luot mua thap nhat', 'mon it nguoi mua', 'mon ban cham nhat',
    ])
  ) {
    return 'LOW_SELLING';
  }

  if (
    hasPhrase(text, [
      'ban chay nhat', 'ban chay', 'ban nhieu nhat', 'mua nhieu nhat',
      'duoc mua nhieu nhat', 'nhieu nguoi mua nhat', 'mon hot nhat',
      'mon pho bien nhat', 'mon duoc dat nhieu nhat', 'best seller',
    ])
  ) {
    return 'TOP_SELLING';
  }

  if (
    hasPhrase(text, [
      'danh gia thap nhat', 'rating thap nhat', 'it sao nhat',
      'diem thap nhat', 'danh gia te nhat', 'mon te nhat',
      'mon bi danh gia thap', 'mon nao do nhat',
    ])
  ) {
    return 'LOW_RATED';
  }

  if (
    hasPhrase(text, [
      'danh gia cao nhat', 'rating cao nhat', 'nhieu sao nhat',
      'diem cao nhat', 'duoc danh gia tot nhat', 'duoc yeu thich nhat',
      'mon ngon nhat', 'mon tot nhat',
    ])
  ) {
    return 'TOP_RATED';
  }

  if (
    hasPhrase(text, [
      're nhat', 'gia thap nhat', 'gia thap', 'mon gia mem nhat',
      'mon re tien nhat', 'it tien nhat',
    ])
  ) {
    return 'LOW_PRICE';
  }

  if (
    hasPhrase(text, [
      'dat nhat', 'mac nhat', 'gia cao nhat', 'gia cao', 'mon dat tien nhat',
    ])
  ) {
    return 'HIGH_PRICE';
  }

  if (
    hasPhrase(text, ['mon con hang', 'mon dang ban', 'mon co san', 'mon co the dat'])
  ) {
    return 'AVAILABLE';
  }

  if (
    hasPhrase(text, ['mon het hang', 'mon khong con hang', 'mon tam het', 'mon ngung ban'])
  ) {
    return 'UNAVAILABLE';
  }

  if (
    /\b(duoi|nho hon|thap hon|toi da|khong qua|tren|lon hon|cao hon|tu|trong khoang|khoang|tam gia|ngan sach)\b/.test(text) &&
    /\d/.test(text)
  ) {
    return 'FILTER_PRICE';
  }

  if (
    hasPhrase(text, [
      'goi y', 'nen an gi', 'hom nay an gi', 'tu van', 'ban goi y',
      'chon mon', 'muon an gi', 'an mon gi', 'mon nao ngon', 'uong gi',
    ])
  ) {
    return 'RECOMMEND';
  }

  if (
    hasPhrase(text, [
      'tim mon', 'co mon', 'muon an', 'toi muon an', 'mon nao co',
      'tim kiem', 'cho toi mon', 'muon uong',
    ])
  ) {
    return 'SEARCH_FOOD';
  }

  return 'UNKNOWN';
}

// --------------------------------------------------
// 2. ĐỌC GIÁ TIỀN (Hỗ trợ k, nghìn, triệu, đồng)
// --------------------------------------------------

function extractMoneyValues(message: string): number[] {
  const text = normalize(message);
  const regex = /(\d+(?:[.,]\d+)?)\s*(trieu|tr|k|nghin|ngan|dong|d)?\b/g;

  const values: number[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawNumber = match[1];
    const unit = match[2] || '';
    let value: number;

    if (rawNumber.includes('.') || rawNumber.includes(',')) {
      const parts = rawNumber.split(/[.,]/);
      if (parts[1]?.length === 3 && !['trieu', 'tr'].includes(unit)) {
        value = Number(parts.join(''));
      } else {
        value = Number(rawNumber.replace(',', '.'));
        if (['trieu', 'tr'].includes(unit)) value *= 1000000;
        else if (['k', 'nghin', 'ngan'].includes(unit)) value *= 1000;
      }
    } else {
      value = Number(rawNumber);
      if (['trieu', 'tr'].includes(unit)) value *= 1000000;
      else if (['k', 'nghin', 'ngan'].includes(unit)) value *= 1000;
    }

    if (Number.isFinite(value) && value > 0) {
      values.push(value);
    }
  }

  return values;
}

// --------------------------------------------------
// 3. CHẤM ĐIỂM ĐỘ KHỚP ĐA TỪ KHÓA (THÔNG MINH HƠN)
// --------------------------------------------------

function scoreFoodsByQuery(
  foods: Food[],
  rawQuery: string
): { exactMatches: Food[]; partialMatches: Food[]; keywords: string[] } {
  const normalizedQuery = normalize(rawQuery);
  const tokens = tokenizeMeaningful(rawQuery);

  if (!normalizedQuery || tokens.length === 0) {
    return { exactMatches: [], partialMatches: [], keywords: [] };
  }

  const scored = foods.map((food) => {
    const nameNorm = normalize(food.name);
    const catNorm = normalize(food.category || '');
    const descNorm = normalize(food.description || '');
    const fullText = `${nameNorm} ${catNorm} ${descNorm}`;

    let score = 0;
    let matchedCount = 0;

    // Ưu tiên cao nhất nếu tên món chứa nguyên cụm từ người dùng hỏi
    if (nameNorm.includes(normalizedQuery) || normalizedQuery.includes(nameNorm)) {
      score += 50;
    }

    // Chấm điểm từng từ có nghĩa
    const hasWord = (source: string, word: string) =>
      ` ${source} `.includes(` ${word} `);

    // Chấm điểm từng từ có nghĩa (khớp đúng nguyên từ để tránh "mi" dính "min")
    tokens.forEach((token) => {
      if (hasWord(nameNorm, token)) {
        score += 12;
        matchedCount += 1;
      } else if (hasWord(catNorm, token)) {
        score += 7;
        matchedCount += 1;
      } else if (hasWord(descNorm, token)) {
        score += 3;
        matchedCount += 1;
      }
    });

    // Thưởng thêm nếu khớp hầu hết từ khóa trong câu
    const matchRatio = matchedCount / tokens.length;
    if (matchRatio === 1) score += 20;

    return { food, score, matchedCount, fullText };
  });

  const sorted = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return Number(b.food.rating) - Number(a.food.rating);
    });

  // Khớp trọn vẹn tất cả từ khóa (vd "Cơm bò" -> khớp cả "com" và "bo")
  const exactMatches = sorted
    .filter((item) => item.matchedCount === tokens.length)
    .map((item) => item.food);

  // Khớp một phần (vd "Cơm gà xối mỡ" -> khớp "com")
  const partialMatches = sorted.map((item) => item.food);

  return { exactMatches, partialMatches, keywords: tokens };
}

// --------------------------------------------------
// 4. KIỂM TRA CÂU HỎI TIẾP NỐI & LỌC GIÁ
// --------------------------------------------------

function isFollowUp(message: string): boolean {
  const text = normalize(message);
  return hasPhrase(text, [
    'con mon nao', 'con mon khac', 'mon khac', 'loai khac',
    'them mon', 'co mon nao nua', 'vay con', 'the con',
    'trong muc gia do', 'voi gia do', 'nhung mon khac',
  ]);
}

function filterByPrice(foods: Food[], message: string): Food[] {
  const text = normalize(message);
  const values = extractMoneyValues(message);
  if (values.length === 0) return foods;

  const first = values[0];
  const second = values[1];

  if (text.includes('tu ') || text.includes('trong khoang') || text.includes('khoang')) {
    if (second !== undefined) {
      const min = Math.min(first, second);
      const max = Math.max(first, second);
      return foods.filter((f) => Number(f.price) >= min && Number(f.price) <= max);
    }
  }

  if (text.includes('tren ') || text.includes('lon hon') || text.includes('cao hon')) {
    return foods.filter((f) => Number(f.price) >= first);
  }

  return foods.filter((f) => Number(f.price) <= first);
}

// --------------------------------------------------
// 5. HÀM TRẢ LỜI CHÍNH
// --------------------------------------------------

export function getChatbotResponse(
  message: string,
  foods: Food[],
  previousContext: ChatContext = EMPTY_CONTEXT
): ChatbotResult {
  const detectedIntent = classifyIntent(message);
  const followUp = isFollowUp(message);
  const moneyValues = extractMoneyValues(message);

  const emptyResult = (
    answer: string,
    currentIntent: Intent = detectedIntent
  ): ChatbotResult => ({
    intent: currentIntent,
    foods: [],
    answer,
    context: EMPTY_CONTEXT,
  });

  if (detectedIntent === 'GREETING') {
    return emptyResult(
      'Xin chào! Mình là trợ lý IUHFood. Bạn muốn tìm món gì, hỏi theo ngân sách hay xem món bán chạy nhất hôm nay?'
    );
  }

  const allFoods = [...foods];
  const availableFoods = allFoods.filter((food) => food.isAvailable);

  if (detectedIntent === 'TOP_SELLING') {
    const result = [...availableFoods].sort((a, b) => Number(b.sold) - Number(a.sold));
    return {
      intent: detectedIntent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món bán chạy nhất tại IUHFood:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'LOW_SELLING') {
    const result = [...availableFoods].sort((a, b) => Number(a.sold) - Number(b.sold));
    return {
      intent: detectedIntent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có lượt bán thấp nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'TOP_RATED') {
    const result = [...availableFoods].sort((a, b) => Number(b.rating) - Number(a.rating));
    return {
      intent: detectedIntent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món được đánh giá cao nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'LOW_RATED') {
    const result = [...availableFoods].sort((a, b) => Number(a.rating) - Number(b.rating));
    return {
      intent: detectedIntent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có đánh giá thấp nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'HIGH_PRICE') {
    const result = [...availableFoods].sort((a, b) => Number(b.price) - Number(a.price));
    return {
      intent: detectedIntent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có giá cao nhất:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'LOW_PRICE') {
    const result = [...availableFoods].sort((a, b) => Number(a.price) - Number(b.price));
    return {
      intent: detectedIntent,
      foods: result.slice(0, 5),
      answer: 'Đây là những món có giá mềm nhất tại quán:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'AVAILABLE') {
    return {
      intent: detectedIntent,
      foods: availableFoods.slice(0, 5),
      answer: 'Đây là những món hiện đang có thể đặt ngay:',
      context: EMPTY_CONTEXT,
    };
  }

  if (detectedIntent === 'UNAVAILABLE') {
    const unavailableFoods = allFoods.filter((food) => !food.isAvailable);
    return {
      intent: detectedIntent,
      foods: unavailableFoods.slice(0, 5),
      answer:
        unavailableFoods.length > 0
          ? 'Đây là những món hiện đang tạm hết hàng:'
          : 'Hiện tất cả các món trong thực đơn đều đang mở bán bạn nhé!',
      context: EMPTY_CONTEXT,
    };
  }

  // Xử lý tìm kiếm, lọc giá và gợi ý thông minh
  const budget =
    moneyValues.length > 0
      ? moneyValues[0]
      : followUp
        ? previousContext.budget
        : null;

  let pool = [...availableFoods];

  if (detectedIntent === 'FILTER_PRICE') {
    pool = filterByPrice(pool, message);
  } else if (followUp && budget !== null) {
    pool = pool.filter((food) => Number(food.price) <= budget);
  }

  const queryForSearch =
    followUp && previousContext.keyword && tokenizeMeaningful(message).length === 0
      ? previousContext.keyword
      : message;

  const { exactMatches, partialMatches, keywords } = scoreFoodsByQuery(pool, queryForSearch);
  const keywordString = keywords.join(' ');

  const context: ChatContext = {
    budget:
      detectedIntent === 'FILTER_PRICE' || (followUp && budget !== null) ? budget : null,
    keyword: keywordString || (followUp ? previousContext.keyword : ''),
  };

  // Trường hợp 1: Khớp chuẩn từ khóa (vd: "Cơm bò" -> ra đúng Cơm bò lúc lắc đầu tiên)
  if (exactMatches.length > 0) {
    return {
      intent: detectedIntent === 'UNKNOWN' ? 'SEARCH_FOOD' : detectedIntent,
      foods: exactMatches.slice(0, 5),
      answer:
        detectedIntent === 'FILTER_PRICE'
          ? 'Mình tìm được các món khớp mức giá và yêu cầu của bạn:'
          : `Đây là những món phù hợp nhất với "${message.trim()}":`,
      context,
    };
  }

  // Trường hợp 2: Chưa có đúng món đó (vd: "Cơm gà xối mỡ"), nhưng có món cùng nhóm ("Cơm")
  if (partialMatches.length > 0) {
    return {
      intent: 'SEARCH_FOOD',
      foods: partialMatches.slice(0, 5),
      answer: `Hiện quán chưa có đúng món "${message.trim()}", nhưng bạn tham khảo các món gần giống nhất này nhé:`,
      context,
    };
  }

  // Trường hợp 3: Lọc theo giá không cần từ khóa tên món
  if (detectedIntent === 'FILTER_PRICE' && pool.length > 0) {
    const sortedByRating = [...pool].sort((a, b) => Number(b.rating) - Number(a.rating));
    return {
      intent: 'FILTER_PRICE',
      foods: sortedByRating.slice(0, 5),
      answer: 'Mình tìm được các món phù hợp với mức giá bạn yêu cầu:',
      context,
    };
  }

  // Trường hợp 4: Hỏi gợi ý chung hoặc món lạ không có trong menu -> Gợi ý top bán chạy để không bị cụt
  // Trường hợp 4: Tìm không ra -> Gợi ý đủ bộ Cơm + Phở + Nước
  const pickByGroup = (words: string[]) =>
    availableFoods.find((f) => {
      const text = normalize(`${f.name} ${f.category}`);
      return words.some((w) => ` ${text} `.includes(` ${w} `));
    });

  const riceItem = pickByGroup(['com']);
  const phoItem = pickByGroup(['pho']);
  const drinkItem = pickByGroup(['tra', 'ca phe', 'sinh to', 'nuoc', 'latte', 'matcha']);

  const balancedFallback = [riceItem, phoItem, drinkItem].filter(
    (item): item is Food => Boolean(item)
  );

  const finalFallback =
    balancedFallback.length > 0
      ? balancedFallback
      : [...availableFoods].sort((a, b) => Number(b.sold) - Number(a.sold)).slice(0, 3);

  if (detectedIntent === 'RECOMMEND') {
    return {
      intent: 'RECOMMEND',
      foods: finalFallback,
      answer: 'Mình gợi ý bạn thử combo Cơm, Phở và Nước đang được yêu thích tại IUHFood nhé:',
      context: EMPTY_CONTEXT,
    };
  }

  return {
    intent: detectedIntent,
    foods: finalFallback,
    answer: `Hiện thực đơn chưa có món khớp với "${message.trim()}". Bạn thử tham khảo các món Cơm, Phở và Nước này nhé:`,
    context: EMPTY_CONTEXT,
  };
}