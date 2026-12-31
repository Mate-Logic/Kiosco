import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icono, icono, type NombreIcono } from '@/components/ui';
import { BottomTabInset, Paleta } from '@/constants/theme';

/** Versión web de la barra de navegación inferior (imita la barra de Material en Android). */
export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <View
          style={{ height: BottomTabInset }}
          className="absolute bottom-0 w-full flex-row items-center justify-center border-t border-linea bg-superficie">
          <TabTrigger name="index" href="/" asChild>
            <BotonPestana nombre={icono('cart.fill', 'point_of_sale')} texto="Venta" />
          </TabTrigger>
          <TabTrigger name="resumen" href="/resumen" asChild>
            <BotonPestana nombre={icono('chart.bar.fill', 'bar_chart')} texto="Resumen" />
          </TabTrigger>
          <TabTrigger name="inicio" href="/inicio" asChild>
            <BotonPestana nombre={icono('house.fill', 'home')} texto="Kiosco" />
          </TabTrigger>
          <TabTrigger name="productos" href="/productos" asChild>
            <BotonPestana nombre={icono('shippingbox.fill', 'inventory_2')} texto="Productos" />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

interface BotonPestanaProps extends TabTriggerSlotProps {
  nombre: NombreIcono;
  texto: string;
}

function BotonPestana({ nombre, texto, isFocused, ref, ...props }: BotonPestanaProps) {
  return (
    <Pressable
      {...props}
      ref={ref as ComponentProps<typeof Pressable>['ref']}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      className="h-full max-w-[200px] flex-1 justify-center">
      <View className="items-center gap-1">
        <View className={`h-8 w-16 items-center justify-center rounded-full ${isFocused ? 'bg-primario-suave' : ''}`}>
          <Icono nombre={nombre} color={isFocused ? Paleta.primarioTinta : Paleta.tinta2} tamano={22} />
        </View>
        <Text className={`text-[13px] ${isFocused ? 'font-semibold text-primario-tinta' : 'text-tinta-2'}`}>
          {texto}
        </Text>
      </View>
    </Pressable>
  );
}
