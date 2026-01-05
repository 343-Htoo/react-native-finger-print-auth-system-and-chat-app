import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Input } from '../atoms/Input';
import { Icon } from '../atoms/Icon';

export const FormField = ({ iconSource, ...inputProps }) => (
  <View style={styles.container}>
    <Icon source={iconSource} />
    <Input {...inputProps} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
});