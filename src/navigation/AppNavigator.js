// import 'react-native-gesture-handler'; //for drawer
// import React, { useState, useEffect } from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { createDrawerNavigator } from '@react-navigation/drawer';
// import auth from '@react-native-firebase/auth';
// import { ActivityIndicator, View } from 'react-native';

// // Screens
// import SignUpScreen from '../screens/SignUpScreen';
// import SignInScreen from '../screens/SignInScreen';
// import HomeScreen from '../screens/HomeScreen';
// import UserListScreen from '../screens/UserListScreen';

// const Stack = createNativeStackNavigator();
// const Drawer = createDrawerNavigator();

// // ၁။ Login auth
// const DrawerNavigator = () => {
//   return (
//     <Drawer.Navigator
//       screenOptions={{
//         headerStyle: { backgroundColor: '#4B0082' },
//         headerTintColor: '#fff',
//         drawerActiveTintColor: '#4B0082',
//       }}
//     >
//       <Drawer.Screen
//         name="Home"
//         component={HomeScreen}
//         options={{ title: 'Home Page' }}
//       />
//       <Drawer.Screen
//         name="UserList"
//         component={UserListScreen}
//         options={{ title: 'Friends List' }}
//       />
//     </Drawer.Navigator>
//   );
// };

// // AppNavigator
// const AppNavigator = () => {
//   const [initializing, setInitializing] = useState(true);
//   const [user, setUser] = useState(null);

//   // Auth State change
//   useEffect(() => {
//     const subscriber = auth().onAuthStateChanged((userState) => {
//       setUser(userState);
//       if (initializing) setInitializing(false);
//     });
//     return subscriber; // cleanup on unmount
//   }, []);

//   // Loading
//   if (initializing) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//         <ActivityIndicator size="large" color="#4B0082" />
//       </View>
//     );
//   }

//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         {user ? (
//           // User ရှိလျှင် (Login ဝင်ထားလျှင်) Drawer ကို ပြမည်
//           <Stack.Screen name="MainDrawer" component={DrawerNavigator} />
//         ) : (
//           // User မရှိလျှင် (Login မဝင်ရသေးလျှင်) Auth Screens ကို ပြမည်
//           <>
//             <Stack.Screen name="SignIn" component={SignInScreen}/>
//             <Stack.Screen name="SignUp" component={SignUpScreen} />
//           </>
//         )}
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// };

// export default AppNavigator;

import React from 'react';
//import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import SignUpScreen from '../screens/SignUpScreen';
import SignInScreen from '../screens/SignInScreen';
import HomeScreen from '../screens/HomeScreen';
import UserListScreen from '../screens/UserListScreen';
import ChatDetailScreen from '../screens/ChatDetailScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
    
      <Stack.Navigator
        initialRouteName="SignIn"
        screenOptions={{
          headerShown: false,
        }}
      >
       <Stack.Screen name="SignIn" component={SignInScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="UserList" component={UserListScreen} />
      <Stack.Screen name="ChatDetail" component={ChatDetailScreen}/>
      </Stack.Navigator>
    
    </NavigationContainer>
  );
};

export default AppNavigator;
