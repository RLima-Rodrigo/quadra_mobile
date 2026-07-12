import React from "react";
import { Pressable, Text } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

export function Chip({
  label,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.pill,
        backgroundColor: selected ? colors.primary : colors.surfaceAlt,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Text style={{ color: selected ? colors.textOnPrimary : colors.text, ...typography.captionStrong }}>{label}</Text>
    </Pressable>
  );
}
