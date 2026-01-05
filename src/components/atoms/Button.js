
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export const Button = ({ label, onPress, style, textStyle, children }) => (
  <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
    <Text style={[styles.text, textStyle]}>{label}</Text>
    {children}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  text: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});