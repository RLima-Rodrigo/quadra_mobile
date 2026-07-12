import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "md" | "lg" | "sm";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  fullWidth = true,
  style,
}: ButtonProps) {
  const { colors, radius } = useTheme();
  const isDisabled = disabled || loading;

  const backgroundByVariant: Record<Variant, string> = {
    primary: colors.primary,
    secondary: colors.surfaceAlt,
    outline: "transparent",
    ghost: "transparent",
    danger: colors.danger,
  };
  const textColorByVariant: Record<Variant, string> = {
    primary: colors.textOnPrimary,
    secondary: colors.text,
    outline: colors.primary,
    ghost: colors.primary,
    danger: colors.textOnPrimary,
  };
  const borderByVariant: Record<Variant, string | undefined> = {
    primary: undefined,
    secondary: undefined,
    outline: colors.borderStrong,
    ghost: undefined,
    danger: undefined,
  };
  const paddingBySize: Record<Size, number> = { sm: 9, md: 13, lg: 16 };
  const fontSizeBySize: Record<Size, number> = { sm: 13, md: 15, lg: 16 };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: backgroundByVariant[variant],
          borderRadius: radius.md,
          paddingVertical: paddingBySize[size],
          borderWidth: borderByVariant[variant] ? 1 : 0,
          borderColor: borderByVariant[variant],
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColorByVariant[variant]} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={{ color: textColorByVariant[variant], fontSize: fontSizeBySize[size], fontWeight: "600" }}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    paddingHorizontal: 18,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});
