
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Food } from '../../types/Food';
import { getFoods } from '../../services/foodService';
import {
  getChatbotResponse,
  ChatContext,
} from '../../services/chatbotService';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  foods?: Food[];
}

export default function ChatbotScreen() {
  const { width, height } = useWindowDimensions();

  const navigation = useNavigation<any>();

  const scrollViewRef = useRef<any>(null);

const scrollToBottom = () => {
  requestAnimationFrame(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  });
  setTimeout(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, 250);
};

useEffect(() => {
  const showSub = Keyboard.addListener('keyboardDidShow', scrollToBottom);
  return () => showSub.remove();
}, []);

  const [foods, setFoods] = useState<Food[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Xin chào! Mình là trợ lý IUHFood. Bạn muốn tìm món gì hôm nay? Bạn có thể hỏi về món ăn, ngân sách hoặc món bán chạy nhé!',
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [chatContext, setChatContext] = useState<ChatContext>({
    budget: null,
    keyword: '',
  });

  useEffect(() => {
    loadFoods();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const loadFoods = async () => {
    try {
      const data = await getFoods();
      setFoods(data);
    } catch (error) {
      console.log('Loi tai danh sach mon an:', error);
    } finally {
      setLoadingFoods(false);
    }
  };


  const sendMessage = async () => {
    const question = input.trim();

    if (!question || loading || loadingFoods) return;

    // Hiển thị câu hỏi của người dùng
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Luôn tải danh sách món ăn mới nhất từ MockAPI
      const latestFoods = await getFoods();

      // Cập nhật danh sách món ăn mới
      setFoods(latestFoods);

      // Phân tích câu hỏi với ngữ cảnh trước đó
      const result = getChatbotResponse(
        question,
        latestFoods,
        chatContext
      );

      // Cập nhật ngữ cảnh cho câu hỏi tiếp theo
      setChatContext(result.context);

      // Hiển thị câu trả lời
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: result.answer,
        foods: result.foods,
      };

      setMessages((prev) => [...prev, botMessage]);

      scrollToBottom();

    } catch (error) {
      console.log('Lỗi tải dữ liệu Chatbot:', error);

      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          sender: 'bot',
          text: 'Không thể tải dữ liệu món ăn mới nhất. Bạn kiểm tra kết nối mạng và thử lại nhé!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };


  const renderFood = (food: Food) => (
    <TouchableOpacity
      key={food.id}
      style={styles.foodCard}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('FoodDetail', { food })}
    >
      <Image
        source={{ uri: food.image }}
        style={styles.foodImage}
        resizeMode="cover"
      />

      <View style={styles.foodInfo}>
        <Text style={styles.foodName} numberOfLines={1}>
          {food.name}
        </Text>

        <Text style={styles.foodPrice}>
          {food.price.toLocaleString('vi-VN')}đ
        </Text>

        <Text style={styles.foodRating}>
          ⭐ {food.rating} · Đã bán {food.sold}
        </Text>

        <Text style={styles.foodDetailHint}>
          Nhấn để xem chi tiết →
        </Text>
      </View>
    </TouchableOpacity>
  );


  const renderMessage = (message: ChatMessage) => (
    <View
      key={message.id}
      style={[
        styles.messageRow,
        message.sender === 'user'
          ? styles.userRow
          : styles.botRow,
      ]}
    >
      {message.sender === 'bot' && (
        <View style={styles.botAvatar}>
          <Text style={styles.avatarText}>AI</Text>
        </View>
      )}

      <View
        style={[
          styles.messageContent,
          message.sender === 'user'
            ? styles.userMessage
            : styles.botMessage,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            message.sender === 'user' && styles.userMessageText,
          ]}
        >
          {message.text}
        </Text>

        {message.foods && message.foods.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.foodList}
          >
            {message.foods.map(renderFood)}
          </ScrollView>
        )}
      </View>
    </View>
  );

return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        key={`${width}-${height}`}
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerAvatar}>
            <Text style={styles.avatarText}>AI</Text>
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>IUHFood Assistant</Text>
            <Text style={styles.headerSubtitle}>
              Trợ lý tư vấn món ăn
            </Text>
          </View>
        </View>

        {/* Chat messages */}
        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={scrollToBottom}
          style={styles.chatArea}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map(renderMessage)}

          {loading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#E84C3D" />
              <Text style={styles.loadingText}>
                Đang tìm món phù hợp...
              </Text>
            </View>
          )}

          {loadingFoods && (
            <Text style={styles.loadingFoods}>
              Đang tải danh sách món ăn...
            </Text>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            onFocus={scrollToBottom}
            placeholder="Nhập câu hỏi của bạn..."
            placeholderTextColor="#999"
            multiline
            maxLength={300}
            editable={!loading && !loadingFoods}
            onSubmitEditing={sendMessage}
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!input.trim() || loading || loadingFoods) &&
              styles.disabledButton,
            ]}
            onPress={sendMessage}
            disabled={!input.trim() || loading || loadingFoods}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E84C3D',
    padding: 16,
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#E84C3D',
    fontWeight: 'bold',
    fontSize: 14,
  },
  headerInfo: {
    marginLeft: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFE4E0',
    fontSize: 12,
    marginTop: 3,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: 14,
    paddingBottom: 20,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  botRow: {
    justifyContent: 'flex-start',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  botAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FCE5E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageContent: {
    maxWidth: '86%',
    borderRadius: 16,
    padding: 12,
  },
  botMessage: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 4,
  },
  userMessage: {
    backgroundColor: '#E84C3D',
    borderTopRightRadius: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 21,
    color: '#333333',
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  foodList: {
    marginTop: 12,
  },
  foodCard: {
    width: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  foodImage: {
    width: '100%',
    height: 95,
    backgroundColor: '#EEEEEE',
  },
  foodInfo: {
    padding: 9,
  },
  foodName: {
    fontWeight: 'bold',
    fontSize: 13,
    color: '#333333',
  },
  foodPrice: {
    color: '#E84C3D',
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 5,
  },
  foodRating: {
    color: '#777777',
    fontSize: 11,
    marginTop: 4,
  },
  foodDetailHint: {
    color: '#E84C3D',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 7,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 40,
    marginBottom: 12,
  },
  loadingText: {
    marginLeft: 8,
    color: '#777777',
    fontSize: 12,
  },
  loadingFoods: {
    textAlign: 'center',
    color: '#999999',
    fontSize: 12,
    marginTop: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    backgroundColor: '#F3F3F3',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    fontSize: 14,
    color: '#333333',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E84C3D',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  disabledButton: {
    opacity: 0.45,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
});
