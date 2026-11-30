import { Text } from 'react-native';

export function TextoError({ mensaje }: { mensaje: string | null | undefined }) {
  if (!mensaje) {
    return null;
  }
  return (
    <Text className="text-sm font-medium text-peligro-tinta" accessibilityRole="alert">
      {mensaje}
    </Text>
  );
}
