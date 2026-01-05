import { ArrowLeft, Info, Phone, Send, Video } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  TextInput,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { create } from 'react-native/types_generated/Libraries/ReactNative/ReactFabricPublicInstance/ReactNativeAttributePayload';

const ChatDetailScreen = ({ route, navigation }) => {
  const { receiverData } = route.params;
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const currentUser = auth().currentUser;

  // Chat Room ID
  const chatId =
    currentUser.uid > receiverData.id
      ? `${currentUser.uid}_${receiverData.id}`
      : `${receiverData.id}_${currentUser.uid}`;
  //for firestroe old data create data
  useEffect(() => {
    const unsubscribe = firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .orderBy('createdAt', 'desc')
      .onSnapshot(querySnapshot => {
        const msgList = querySnapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id,
        }));
        setMessages(msgList);
      });

    return () => unsubscribe();
  }, [chatId]);

  //   send message function
  const onSend = async () => {
  if (inputText.trim().length === 0) return;
  const currentInput = inputText;
  setInputText('');

  try {
    // ၁။ Chat Room ထဲကို စာပို့တာ (ပုံမှန်အတိုင်းပဲ)
    await firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .add({
        text: currentInput,
        senderId: currentUser.uid,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

    // ၂။ ကိုယ့်ရဲ့ User List မှာပဲ ပေါ်အောင် လုပ်မယ်
    // ကိုယ့်ရဲ့ ID အောက်က 'conversations' ဆိုတဲ့နေရာမှာ သိမ်းပါမယ်
   // တစ်ဖက်လူအတွက် update လုပ်မယ်
    await firestore()
    .collection('users')
    .doc(receiverData.id)
    .update({
      [`lastMessages.${currentUser.uid}`]: currentInput,
      // [`unreadCounts.${currentUser.uid}`]: firestore.FieldValue.increment(1), 
      lastMessageTime: firestore.FieldValue.serverTimestamp(),
    });

    // ကိုယ့်အတွက် update လုပ်မယ်
    await firestore()
    .collection('users')
    .doc(currentUser.uid)
    .update({
      [`lastMessages.${receiverData.id}`]: `You: ${currentInput}`,
      lastMessageTime: firestore.FieldValue.serverTimestamp(),
    });

  } catch (error) {
    console.log('Error:', error);
  }
};

  //    view message bubble
  const renderItem = ({ item }) => {
    const isMine = item.senderId === currentUser.uid;
    return (
      <View
        style={[styles.bubble, isMine ? styles.myBubble : styles.otherBubble]}
      >
        <Text style={isMine ? styles.myText : styles.otherText}>
          {item.text}
        </Text>
        <Text style={styles.chatDate}>
          {item.createdAt?.toDate().toLocaleTimeString()}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --message header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft color="#400345ff" size={28} />
          </TouchableOpacity>
          <Image style={styles.avatar} />
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.userName}>{receiverData.name}</Text>
            <Text style={styles.statusText}>Active now</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Phone color="#007AFF" size={22} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Video color="#007AFF" size={22} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Info color="#007AFF" size={22} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* message list */}
      <FlatList
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        inverted
        contentContainerStyle={{ padding: 15 }}
      />

      {/* Input text Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Aa"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity onPress={onSend} style={styles.sendBtn}>
            <Send
              color={inputText.length > 0 ? '#007AFF' : '#B0B0B0'}
              size={24}
            />
          </TouchableOpacity>
        </View> 
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#d90bd6ff',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginLeft: 10,
    borderColor: '#570a4bff',
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusText: {
    fontSize: 12,
    color: '#10B981',
  },
  headerRight: {
    flexDirection: 'row',
  },
  iconBtn: {
    padding: 8,
  },
  // message list
  bubble: { padding: 12, borderRadius: 20, marginVertical: 4, maxWidth: '75%' },
  myBubble: { alignSelf: 'flex-end', backgroundColor: '#007AFF' },
  otherBubble: { alignSelf: 'flex-start', backgroundColor: '#F0F0F0' },
  myText: { color: '#fff' },
  chatDate: {
    fontSize: 10,
    color: '#1de731ff',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  otherText: { color: '#000' },
  createdAt: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  // input text
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
    borderTopWidth: 15,
    borderTopColor: '#fff',
    marginBottom: 5,
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendBtn: {
    marginLeft: 10,
    padding: 5,
    color: '#460a3eff',
  },
});

export default ChatDetailScreen;
