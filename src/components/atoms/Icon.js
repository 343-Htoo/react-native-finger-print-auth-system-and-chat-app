import React from 'react';

export const Icon = ({ source: IconComponent, size = 20, color = '#6b7280', ...props }) => {
  return <IconComponent size={size} color={color} {...props} />;
};
