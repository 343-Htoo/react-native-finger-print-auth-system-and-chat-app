import React from 'react';
import { TextInput, StyleSheet } from 'react-native';

export const Input = ({ ...props }) => (
  <TextInput 
    style={styles.input} 
    placeholderTextColor="#9ca3af"
    {...props} 
  />
);

const styles = StyleSheet.create({
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#374151' },
});