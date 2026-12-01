import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

const liquid = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type Props = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  dark?: boolean;
};

/**
 * Superficie translúcida:
 * - iPhone con Liquid Glass: efecto nativo del sistema.
 * - iPhone anterior y web: desenfoque.
 * - Android: capa semitransparente (el desenfoque real queda pendiente).
 */
export function Glass({ children, style, radius = 28, dark = false }: Props) {
  const shape: ViewStyle = { borderRadius: radius, overflow: 'hidden' };

  if (liquid) {
    return (
      <GlassView
        style={[shape, style]}
        colorScheme={dark ? 'dark' : 'light'}
        tintColor={dark ? 'rgba(41,28,14,0.35)' : 'rgba(225,212,194,0.25)'}>
        {children}
      </GlassView>
    );
  }

  const android = Platform.OS === 'android';
  const fill = dark
    ? `rgba(110,71,59,${android ? 0.72 : 0.38})`
    : `rgba(255,249,240,${android ? 0.78 : 0.42})`;

  return (
    <View style={[shape, styles.border, dark ? styles.borderDark : styles.borderLight, style]}>
      {!android && (
        <BlurView
          intensity={40}
          tint={dark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
      {/* Brillo superior que simula el reflejo del vidrio. */}
      <LinearGradient
        colors={[dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0)']}
        end={{ x: 0.6, y: 0.7 }}
        style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  border: { borderWidth: 1 },
  borderLight: { borderColor: 'rgba(255,255,255,0.65)' },
  borderDark: { borderColor: 'rgba(255,255,255,0.16)' },
});
