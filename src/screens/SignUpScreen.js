
import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  Platform, // Platform စစ်ဖို့ ထည့်ထားပါ
} from 'react-native';
import { SignUpForm } from '../components/organisms/SignUpForm';
import { AppContext } from '../context/AppContext';
import auth from '@react-native-firebase/auth';
import storage from '@react-native-firebase/storage';
import firestore from '@react-native-firebase/firestore';

const { height } = Dimensions.get('window');

const SignUpScreen = ({ navigation }) => {
  const { setUser , setLoading , showLoading , hideLoading} = useContext(AppContext);

  const handleRegister = async (name, email, password, imageUri) => {
    // ၁။ Input 
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    //loading
    showLoading();

    try {
      //  Firebase Authentication 
      const result = await auth().createUserWithEmailAndPassword(email, password);
      const currentUserId = result.user.uid;
      
      let downloadURL = null;

      if (imageUri) {
        // Image Pic
        const uploadUri = Platform.OS === 'android' ? imageUri.replace('file://', '') : imageUri;
        const reference = storage().ref(`profile_pics/${currentUserId}.jpg`);

        try {
          console.log("Uploading to Storage...");
          await reference.putFile(uploadUri);
          downloadURL = await reference.getDownloadURL();
          console.log("Image Uploaded. URL:", downloadURL);
        } catch (storageError) {
          hideLoading();
          console.error("Storage Error Details:", storageError);
        }
      }

      // Firestore User Data 
      const userData = {
        userId: currentUserId,
        name: name,
        email: email,
        profilePic: downloadURL, 
        createdAt: firestore.FieldValue.serverTimestamp(),
      };

      // Collection 
      await firestore()
        .collection('users')
        .doc(currentUserId)
        .set(userData);

      setUser(userData);
      hideLoading();
      navigation.goBack();
      
      console.log('Registration and Data Save Successful!');
      Alert.alert('Success', 'Account created successfully!');

    } catch (error) {
      
      console.error("Main Register Error:", error);
      Alert.alert('Registration failed', error.message);
      hideLoading();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>WELCOME</Text>
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.title}>Sign-Up</Text>

        {/* imageUri*/}
        <SignUpForm onRegister={handleRegister} />

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.footerLink}
        >
          <Text style={styles.toggleText}>
            Already have an account? <Text style={styles.boldText}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#4B0082' },
  header: {
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 42,
    fontWeight: '900',
    color: 'white',
  },
  formContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    paddingHorizontal: 20,
    paddingTop: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    alignSelf: 'flex-start',
    marginLeft: 20,
  },
  footerLink: { marginVertical: 20 },
  toggleText: { color: '#666' },
  boldText: { color: '#4B0082', fontWeight: 'bold' },
});