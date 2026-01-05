import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Mail, Lock } from 'lucide-react-native';
import { FormField } from '../molecules/FormField';
import { Button } from '../atoms/Button';

export const SignInForm = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <FormField
        iconSource={Mail}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      <FormField
        iconSource={Lock}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Button
        label="Login"
        onPress={() => onLogin(email, password)}
        style={{ backgroundColor: '#4B0082', marginTop: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({ container: { width: '100%', padding: 10 } });
