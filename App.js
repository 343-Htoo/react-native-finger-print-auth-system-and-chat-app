import React, { useContext } from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { AppContext, AppProvider } from './src/context/AppContext'; 
import firebase from '@react-native-firebase/app';

if (!firebase.apps.length) {
    firebase.initializeApp();
}

const GlobalLoading = () => {
  const { loading } = useContext(AppContext);

  // Loading false 
  if (!loading) return null;

  return (
    <Modal transparent visible={loading} animationType="fade">
      <View style={styles.container}>
        <Text style={styles.box}>
          <ActivityIndicator size="large" color="#541253ff" />
        </Text>
      </View>
    </Modal>
  );
};

export default function App() {
  return (
    <AppProvider>          
      <AppNavigator />
      <GlobalLoading />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.5)' 
  },
  box: {
    backgroundColor: '#333',
    padding: 25,
    borderRadius: 15
  }
});