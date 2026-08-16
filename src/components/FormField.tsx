import {
  StyleSheet,
  Text,
  TextInput,
  type KeyboardTypeOptions,
  type TextInputProps,
  View
} from "react-native";
import { memo } from "react";
import { colors, radius, spacing, typography } from "../design/tokens";

type FormFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInputProps["autoCapitalize"];
};

function FormFieldComponent({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  secureTextEntry,
  autoCapitalize
}: FormFieldProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        secureTextEntry={secureTextEntry}
        style={[styles.input, multiline ? styles.multiline : null]}
        textAlignVertical={multiline ? "top" : "center"}
        value={value}
      />
    </View>
  );
}

export const FormField = memo(
  FormFieldComponent,
  (previous, next) =>
    previous.label === next.label &&
    previous.value === next.value &&
    previous.placeholder === next.placeholder &&
    previous.multiline === next.multiline &&
    previous.keyboardType === next.keyboardType &&
    previous.secureTextEntry === next.secureTextEntry &&
    previous.autoCapitalize === next.autoCapitalize
);

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: "uppercase"
  },
  input: {
    minHeight: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: spacing.lg,
    ...typography.body,
    color: colors.textPrimary
  },
  multiline: {
    minHeight: 118,
    paddingTop: spacing.md,
    paddingBottom: spacing.md
  }
});
