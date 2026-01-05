import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Image } from 'react-native'; // Text နဲ့ Image ကို import ထည့်ရန်
import { User, Mail, Lock, Image as ImageIcon } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { FormField } from '../molecules/FormField';
import { Button } from '../atoms/Button';

export const SignUpForm = ({ onRegister }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [imageUri, setImageUri] = useState(null);

  const pickImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.5 });
    if (!result.didCancel && result.assets) {
      setImageUri(result.assets[0].uri);
    }
  };

  //return (...) ဆိုပြီး UI ကို ပြန်ပေးရပါမယ်
  return (
    <View style={styles.container}>
      <FormField 
        iconSource={User} 
        placeholder="Full Name" 
        value={name} 
        onChangeText={setName} 
      />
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

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <View style={styles.placeholder}>
            <ImageIcon color="#666" size={20} />
            <Text style={styles.placeholderText}>Select Profile Picture</Text>
          </View>
        )}
      </TouchableOpacity>

      <Button 
        label="Create Account" 
        onPress={() => onRegister(name, email, password, imageUri)} 
        style={{ backgroundColor: '#059669', marginTop: 10 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({ 
  container: { width: '100%', padding: 20 },
  imagePicker: {
    height: 55,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  preview: { width: '100%', height: '100%', borderRadius: 10 },
  placeholder: { flexDirection: 'row', alignItems: 'center' },
  placeholderText: { marginLeft: 10, color: '#666' }
});