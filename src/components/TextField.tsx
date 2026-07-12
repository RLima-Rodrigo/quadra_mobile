import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string | null;
  rightElement?: React.ReactNode;
};

export function TextField({ label, error, rightElement, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ gap: spacing.xs }}>
      {label ? <Text style={{ color: colors.textMuted, ...typography.captionStrong }}>{label}</Text> : null}
      <View
        style={[
          styles.wrap,
          {
            borderColor: error ? colors.danger : focused ? colors.primary : colors.border,
            borderRadius: radius.md,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={colors.textFaint}
          style={[styles.input, { color: colors.text }, style]}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {rightElement}
      </View>
      {error ? <Text style={{ color: colors.danger, ...typography.caption }}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
  },
});
