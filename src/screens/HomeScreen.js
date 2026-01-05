
import React, { useContext, useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, 
  Alert, Switch, Modal, TextInput, ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppContext } from '../context/AppContext';
import auth from '@react-native-firebase/auth'; 
import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBiometrics from 'react-native-biometrics';
import * as Keychain from 'react-native-keychain';

const rnBiometrics = new ReactNativeBiometrics();

const HomeScreen = ({ navigation }) => {
  const { user, setUser } = useContext(AppContext);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false); // Password ပြ/ဖျောက်ရန်
  const [loading, setLoading] = useState(false);

  // App စဖွင့်သည်နှင့် ယခင်က လက်ဗွေစနစ်ဖွင့်ထားသလား စစ်ဆေးရန်
  useEffect(() => {
    checkStatus();
  }, []);

  // AsyncStorage (ဖုန်းထဲရှိ Memory) မှ လက်ဗွေဖွင့်ထားသည့် Status ကိုယူခြင်း
  const checkStatus = async () => {
    const isEnabled = await AsyncStorage.getItem('biometric_enabled');
    setIsBiometricEnabled(isEnabled === 'true');
  };

  // Switch လေးကို နှိပ်လိုက်သည့်အခါ လုပ်ဆောင်မည့် Logic
  const toggleBiometricSetting = async (value) => {
    if (value) {
      setIsModalVisible(true);
    } else {
      Alert.alert(
        "Disable Fingerprint",
        "လက်ဗွေစနစ်ကို ပိတ်လိုပါသလား?",
        [
          { text: "Cancel", onPress: () => setIsBiometricEnabled(true), style: "cancel" },
          { 
            text: "Confirm", 
            onPress: async () => {
              await AsyncStorage.removeItem('biometric_enabled');
              await Keychain.resetGenericPassword();
              setIsBiometricEnabled(false);
            } 
          }
        ]
      );
    }
  };

  // Password ရိုက်ပြီး "Confirm" နှိပ်သည့်အခါ လုပ်ဆောင်မည့် အဓိက Logic
  const handleSetup = async () => {
    if (!confirmPassword) {
      Alert.alert("Error", "Password ရိုက်ပေးပါ");
      return;
    }
    setLoading(true);

    try {
      // ၁။ လက်ဗွေ Scan ဖတ်မည်
      const { success } = await rnBiometrics.simplePrompt({
        promptMessage: 'အတည်ပြုရန် လက်ဗွေနှိပ်ပါ',
      });

      if (success) {
        // ၂။  - User ရိုက်လိုက်သော Password သည် Firebase အကောင့်နှင့် ကိုက်ညီမှုရှိမရှိ ပြန်စစ်ခြင်း
        const credential = auth.EmailAuthProvider.credential(user.email, confirmPassword);
        await auth().currentUser.reauthenticateWithCredential(credential);

        // အဆင့် (၃) - အောင်မြင်ပါက Password ကို Keychain (Secure Storage) ထဲတွင် အလုံခြုံဆုံးသိမ်းခြင်း
        await Keychain.setGenericPassword(user.email, confirmPassword);
        // အဆင့် (၄) - Cloud Firestore တွင်လည်း ဤ User သည် လက်ဗွေစနစ်သုံးထားကြောင်း Update လုပ်ခြင်း
        await firestore().collection('users').doc(auth().currentUser.uid).update({
          isBiometricEnabled: true,
        });
        // အဆင့် (၅) - ဖုန်းထဲတွင်လည်း ဖွင့်ထားသည်ဟု မှတ်သားလိုက်ခြင်း
        await AsyncStorage.setItem('biometric_enabled', 'true');
        
        setIsBiometricEnabled(true);
        setIsModalVisible(false);
        setConfirmPassword('');
        Alert.alert("Success", "Fingerprint login activated!");
      } else {
        setIsBiometricEnabled(false);
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Password မှားယွင်းနေပါသည်။");
      setIsBiometricEnabled(false);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalVisible(false);
    setConfirmPassword('');
    setIsPasswordVisible(false);
    setIsBiometricEnabled(false);
  };

  const handleLogout = async () => {
    await auth().signOut();
    if (setUser) setUser(null);
    navigation.reset({ index: 0, routes: [{ name: 'SignIn' }] });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Profile Display */}
        <View style={styles.profileBox}>
          <Image 
            source={user?.profilePic ? { uri: user?.profilePic } : { uri: 'https://via.placeholder.com/150' }} 
            style={styles.avatar} 
          />
          <Text style={styles.nameText}>{user?.name}</Text>
          <Text style={styles.emailText}>{user?.email}</Text>
        </View>

        {/* Biometric Switch Card */}
        <View style={styles.settingsCard}>
          <View>
            <Text style={styles.cardTitle}>Use Fingerprint Login</Text>
            <Text style={styles.cardSubTitle}>Security & Privacy</Text>
          </View>
          <Switch
            value={isBiometricEnabled}
            onValueChange={toggleBiometricSetting}
            trackColor={{ false: "#D1D1D1", true: "#4B0082" }}
            thumbColor="#fff"
          />
        </View>

        {/* user list */}
            <TouchableOpacity 
              style={styles.button} 
              onPress={() => navigation.navigate('UserList')}
            >
              <Text style={styles.buttonText}>Go to Friend List</Text>
            </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={{color: 'white', fontWeight: 'bold'}}>Log Out</Text>
        </TouchableOpacity>

        {/* Password Confirmation Modal (PIN Design) */}
        <Modal visible={isModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.iconCircle}>
                 <Text style={{fontSize: 30}}>🔐</Text>
              </View>
              
              <Text style={styles.modalTitle}>Security Check</Text>
              <Text style={styles.modalSub}>Fingerprint ဖွင့်ရန် သင့်အကောင့် Password ကို ရိုက်ထည့်ပါ</Text>
              
              <View style={styles.inputContainer}>
                <TextInput 
                  style={styles.pinInput}
                  placeholder="Password"
                  placeholderTextColor="#5b0e64ff"
                  secureTextEntry={!isPasswordVisible}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeBtn} 
                  onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                >
                  <Text style={styles.eyeText}>
                    {isPasswordVisible ? "HIDE" : "SHOW"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity onPress={closeModal} style={[styles.modalBtn, styles.cancelBtn]}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={handleSetup} 
                  style={[styles.modalBtn, styles.confirmBtn]}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.confirmText}>Confirm</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { paddingVertical: 40, alignItems: 'center' },
  profileBox: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#4B0082' },
  nameText: { fontSize: 22, fontWeight: 'bold', marginTop: 10, color: '#333' },
  emailText: { color: '#666', fontSize: 14 },
  settingsCard: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    width: '90%', backgroundColor: '#fff', padding: 20, borderRadius: 18, 
    elevation: 3, shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  cardSubTitle: { fontSize: 12, color: '#999', marginTop: 2 },
  logoutBtn: { backgroundColor: '#FF3B30', padding: 15, borderRadius: 12, width: '90%', alignItems: 'center', marginTop: 30 },
  
  // Modal PIN Design Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: 'white', padding: 25, borderRadius: 25, alignItems: 'center' },
  iconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#F3E5F5', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#4B0082', marginBottom: 8 },
  modalSub: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  inputContainer: { 
    width: '100%', flexDirection: 'row', alignItems: 'center', 
    backgroundColor: '#F8F9FA', borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', 
    marginBottom: 25, paddingHorizontal: 15 
  },
  pinInput: { flex: 1, paddingVertical: 14, fontSize: 16, color: '#333', fontWeight: '600', letterSpacing: 1 },
  eyeBtn: { padding: 8 },
  eyeText: { fontSize: 11, color: '#4B0082', fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', width: '100%', gap: 10 },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#F5F5F5' },
  confirmBtn: { backgroundColor: '#4B0082' },
  cancelText: { color: '#757575', fontWeight: 'bold' },
  confirmText: { color: '#FFF', fontWeight: 'bold' },
  // button user list
  button: {
     backgroundColor: '#4B0082',
     paddingVertical: 12,
     paddingHorizontal: 25,
     borderRadius: 10,
     marginTop:25,
     width: '80%',
     alignItems: 'center',
   },
   buttonText: {
     color: '#fff',
     fontWeight: 'bold',
     fontSize: 16,
   },
});

export default HomeScreen;