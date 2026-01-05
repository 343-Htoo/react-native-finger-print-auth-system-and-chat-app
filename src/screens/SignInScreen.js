
import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { SignInForm } from '../components/organisms/SignInForm';
import { AppContext } from '../context/AppContext';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBiometrics from 'react-native-biometrics';
import * as Keychain from 'react-native-keychain';

const { height } = Dimensions.get('window');
const rnBiometrics = new ReactNativeBiometrics();

const SignInScreen = ({ navigation }) => {
  const { setUser, showLoading, hideLoading } = useContext(AppContext);

  useEffect(() => {
    // App စဖွင့်တာနဲ့ Biometric စစ်မယ်
    const timer = setTimeout(() => {
      checkBiometricAutoLogin();
    }, 1000); // UI တက်လာအောင် ခဏစောင့်မယ်
    return () => clearTimeout(timer);
  }, []);

  const checkBiometricAutoLogin = async () => {
    const isEnabled = await AsyncStorage.getItem('biometric_enabled');
    if (isEnabled === 'true') {
      handleBiometricLogin();
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const credentials = await Keychain.getGenericPassword();
      if (!credentials) return;

      const { success } = await rnBiometrics.simplePrompt({
        promptMessage: 'Login with Fingerprint',
      });

      if (success) {
        showLoading();
        // Keychain ကရတဲ့ credentials.username (email) နဲ့ credentials.password ကိုသုံးမယ်
        const result = await auth().signInWithEmailAndPassword(credentials.username, credentials.password);
        const userDoc = await firestore().collection('users').doc(result.user.uid).get();
        
        if (userDoc.exists) {
          setUser(userDoc.data());
          hideLoading();
          navigation.replace('Home');
        }
      }
    } catch (error) {
      hideLoading();
      console.log('Biometric Login Error:', error);
    }
  };

  const handleLogin = async (email, password) => {
    showLoading(); 
    try {
      const result = await auth().signInWithEmailAndPassword(email, password);
      const userDoc = await firestore().collection('users').doc(result.user.uid).get();
      if (userDoc.exists) {
        setUser(userDoc.data());
        hideLoading();
        navigation.replace('Home');
      }
    } catch (error) {
      hideLoading(); 
      Alert.alert('Login Failed', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.welcomeText}>WELCOME</Text></View>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Login</Text>
        <SignInForm onLogin={handleLogin} />

        <TouchableOpacity onPress={() => navigation.navigate('SignUp')} style={styles.footerLink}>
          <Text style={styles.toggleText}>Don't have an account? <Text style={styles.boldText}>Sign Up</Text></Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#4B0082' },
  header: { height: height * 0.3, justifyContent: 'center', alignItems: 'center' },
  welcomeText: { fontSize: 42, fontWeight: '900', color: 'white' },
  formContainer: { flex: 1, backgroundColor: 'white', borderTopLeftRadius: 50, borderTopRightRadius: 50, padding: 30, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, alignSelf: 'flex-start' },
  bioButton: { marginTop: 25, padding: 12, borderWidth: 1, borderColor: '#4B0082', borderRadius: 10, width: '100%', alignItems: 'center' },
  bioButtonText: { color: '#4B0082', fontWeight: 'bold' },
  footerLink: { marginTop: 20 },
  toggleText: { color: '#666' },
  boldText: { color: '#4B0082', fontWeight: 'bold' }
});

export default SignInScreen;