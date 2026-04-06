import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { colors, borderRadius, typography } from '../../constants/theme';

interface OTPInputProps {
  length?: number;
  onComplete: (code: string) => void;
  disabled?: boolean;
}

export function OTPInput({ length = 6, onComplete, disabled = false }: OTPInputProps) {
  const [values, setValues] = useState<string[]>(Array(length).fill(''));
  const refs = useRef<Array<TextInput | null>>(Array(length).fill(null));

  const handleChange = (index: number, text: string) => {
    const digit = text.replace(/\D/g, '').slice(-1);
    const newValues = [...values];
    newValues[index] = digit;
    setValues(newValues);

    if (digit && index < length - 1) {
      refs.current[index + 1]?.focus();
    }

    const complete = newValues.join('');
    if (complete.length === length) {
      onComplete(complete);
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !values[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {values.map((val, idx) => (
        <TextInput
          key={idx}
          ref={(ref) => { refs.current[idx] = ref; }}
          style={[styles.cell, val ? styles.cellFilled : styles.cellEmpty]}
          value={val}
          onChangeText={(text) => handleChange(idx, text)}
          onKeyPress={({ nativeEvent }) => handleKeyPress(idx, nativeEvent.key)}
          keyboardType="numeric"
          maxLength={1}
          editable={!disabled}
          selectTextOnFocus
          textAlign="center"
          accessibilityLabel={`OTP digit ${idx + 1}`}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  cell: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderRadius: borderRadius.md,
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text.primary,
    backgroundColor: colors.surface,
  },
  cellEmpty: { borderColor: colors.border },
  cellFilled: { borderColor: colors.primary },
});
