import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { AppContext } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons'; // Icon လေးတွေသုံးရင် ပိုလှလို့ပါ

const UserListScreen = ({ navigation }) => {
  const { loading, showLoading, hideLoading } = useContext(AppContext);
  const [users, setUsers] = useState([]);
  const currentUserId = auth().currentUser?.uid;

  useEffect(() => {
    showLoading();

    // အဓိက အပြောင်းအလဲ- 'users' collection တစ်ခုလုံးကို ပြန်နားထောင်မယ်
    const unsubscribe = firestore()
      .collection('users')
      .onSnapshot(
        querySnapshot => {
          const usersList = [];
          querySnapshot.forEach(doc => {
            if (doc.id !== currentUserId) {
              usersList.push({
                ...doc.data(),
                id: doc.id,
              });
            }
          });

          // စာပို့ထားတဲ့ အချိန်အလိုက် List ကို စီမယ်
          usersList.sort((a, b) => {
            const timeA = a.lastMessageTime?.seconds || 0;
            const timeB = b.lastMessageTime?.seconds || 0;
            return timeB - timeA;
          });

          setUsers(usersList);
          hideLoading();
        },
        error => {
          console.log('Error fetching users:', error);
          hideLoading();
        },
      );

    return () => unsubscribe();
  }, []);

  // Horizontal Scroll (Active/Recent Friends)
  const renderHeader = () => (
    <View style={styles.recentSection}>
      <Text style={styles.sectionTitle}>Recent Chats</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.recentScroll}
      >
        {users.slice(0, 8).map(
          (
            item, // နောက်ဆုံး ၈ ယောက်ကိုပဲ အပေါ်မှာပြမယ်
          ) => (
            <TouchableOpacity
              key={item.id}
              style={styles.recentItem}
              onPress={() =>
                navigation.navigate('ChatDetail', { receiverData: item })
              }
            >
              <View style={styles.recentAvatarContainer}>
                <Image
                  source={{
                    uri: item.profilePic || 'https://via.placeholder.com/150',
                  }}
                  style={styles.recentAvatar}
                />
                <View style={styles.recentOnlineBadge} />
              </View>
              <Text style={styles.recentName} numberOfLines={1}>
                {item.name.split(' ')[0]}
              </Text>
            </TouchableOpacity>
          ),
        )}
      </ScrollView>
      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>All Messages</Text>
    </View>
  );

  // all user list render function
  const renderItem = ({ item }) => {
    // ကိုယ့် ID ကို key အဖြစ်သုံးပြီး ကိုယ်နဲ့ဆိုင်တဲ့စာကိုပဲ ယူမယ်
    const myChatWithThisUser = item.lastMessages
      ? item.lastMessages[auth().currentUser.uid]
      : null;

    return (
      <TouchableOpacity
        style={styles.userCard}
        onPress={() =>
          navigation.navigate('ChatDetail', { receiverData: item })
        }
      >
        <Image
          source={{ uri: item.profilePic || 'https://via.placeholder.com/150' }}
          style={styles.avatar}
        />
        <View style={styles.userInfo}>
          <View style={styles.userHeader}>
            <Text style={styles.userName}>{item.name}</Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={styles.lastMessage}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {myChatWithThisUser ? myChatWithThisUser : item.email}
              </Text>
              {item.lastMessageTime && myChatWithThisUser && (
                <Text style={styles.timeText}>
                  {item.lastMessageTime
                    .toDate()
                    .toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                </Text>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{users.length} Friends</Text>
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No friends active yet.</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffffff',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#750464ff',
    letterSpacing: -0.5,
  },
  // Recent Section
  recentSection: { marginTop: 15 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8E8E93',
    marginBottom: 10,
  },
  recentScroll: { paddingRight: 20 },
  recentItem: { alignItems: 'center', marginRight: 20, width: 65 },
  recentAvatarContainer: { position: 'relative', borderColor: '#dbcedaff' },
  recentAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#a0137bff',
  },
  recentOnlineBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#34C759',
    borderWidth: 2,
    borderColor: '#fff',
  },
  recentName: {
    fontSize: 12,
    marginTop: 5,
    color: '#3A3A3A',
    textAlign: 'center',
  },
  countBadge: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 30,
  },
  userCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 10,
    alignItems: 'center',
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    // Shadow for Android
    elevation: 3,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 20, // Squircle shape (Square rounded)
    backgroundColor: '#F3F4F6',
  },
  onlineBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#34C759',
    borderWidth: 2.5,
    borderColor: '#fff',
  },
  userInfo: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
    color: '#8E8E93',
  },
  arrowIcon: {
    marginLeft: 10,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '500',
  },
  lastMessage: {
    fontSize: 14,
    color: '#2c68e0ff',
    flexShrink: 1,   
    marginRight: 10
  },
});

export default UserListScreen;
