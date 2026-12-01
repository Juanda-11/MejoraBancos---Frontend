import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Glass } from './Glass';
import { colors, IconName } from './theme';

export function IconButton(props: { icon: IconName; label: string; onPress: () => void; dark?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={props.label} onPress={props.onPress}>
      <Glass radius={22} dark={props.dark} style={styles.iconButton}>
        <Ionicons name={props.icon} size={20} color={props.dark ? colors.cream : colors.espresso} />
      </Glass>
    </Pressable>
  );
}

/** Ícono sobre una ficha de vidrio redondeada. */
export function IconTile({ icon, size = 48 }: { icon: IconName; size?: number }) {
  return (
    <Glass radius={size * 0.34} style={[styles.center, { width: size, height: size }]}>
      <Ionicons name={icon} size={size * 0.46} color={colors.cocoa} />
    </Glass>
  );
}

export function Button(props: { title: string; onPress: () => void; busy?: boolean; secondary?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={props.busy}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.button,
        props.secondary && styles.buttonSecondary,
        (pressed || props.busy) && { opacity: 0.7 },
      ]}>
      <Text style={[styles.buttonText, props.secondary && { color: colors.espresso }]}>
        {props.busy ? 'Un momento…' : props.title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.taupe}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function Chips<T extends string>(props: {
  options: { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.chips}>
      {props.options.map((o) => {
        const active = o.value === props.value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => props.onChange(o.value)}
            style={[styles.chip, active && styles.chipActive]}>
            {o.icon && <Ionicons name={o.icon} size={14} color={active ? colors.cream : colors.cocoa} />}
            <Text style={[styles.chipText, active && { color: colors.cream }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Progress({ value, color }: { value: number; color: string }) {
  return (
    <View style={styles.track}>
      <View style={[styles.bar, { width: `${Math.min(100, value * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Sheet(props: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={props.visible} transparent animationType="slide" onRequestClose={props.onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} accessibilityLabel="Cerrar" onPress={props.onClose} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.title}>{props.title}</Text>
            <IconButton icon="close" label="Cerrar" onPress={props.onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16 }}>
            {props.children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Empty({ icon, text }: { icon: IconName; text: string }) {
  return (
    <Glass style={styles.empty}>
      <IconTile icon={icon} />
      <Text style={styles.muted}>{text}</Text>
    </Glass>
  );
}

export const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: colors.espresso },
  heading: { fontSize: 28, fontWeight: '800', color: colors.espresso },
  text: { fontSize: 15, fontWeight: '600', color: colors.espresso },
  muted: { fontSize: 13, color: colors.cocoa, lineHeight: 19 },
  label: { fontSize: 13, fontWeight: '600', color: colors.cocoa },
  error: { color: colors.danger, fontSize: 14, textAlign: 'center' },
  card: { padding: 18, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  button: { backgroundColor: colors.espresso, borderRadius: 24, paddingVertical: 15, alignItems: 'center' },
  buttonSecondary: { backgroundColor: 'rgba(255,249,240,0.6)', borderWidth: 1, borderColor: colors.stone },
  buttonText: { color: colors.cream, fontSize: 16, fontWeight: '700' },
  input: {
    backgroundColor: 'rgba(255,249,240,0.75)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.stone,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
    color: colors.espresso,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: 'rgba(255,249,240,0.6)',
    borderWidth: 1,
    borderColor: colors.stone,
  },
  chipActive: { backgroundColor: colors.cocoa, borderColor: colors.cocoa },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.cocoa },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(110,71,59,0.18)', overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(41,28,14,0.45)' },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.paper,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    padding: 24,
    paddingBottom: 36,
    gap: 18,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  empty: { padding: 24, gap: 12, alignItems: 'center' },
});
