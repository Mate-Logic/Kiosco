import { NativeTabs } from 'expo-router/native-tabs';

import { Paleta } from '@/constants/theme';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Paleta.superficie}
      indicatorColor={Paleta.primarioSuave}
      rippleColor={Paleta.campo}
      tintColor={Paleta.primario}
      iconColor={{ default: Paleta.tinta2, selected: Paleta.primarioTinta }}
      labelStyle={{
        default: { color: Paleta.tinta2, fontSize: 13 },
        selected: { color: Paleta.primarioTinta, fontSize: 13, fontWeight: '600' },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Venta</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="cart.fill" md="point_of_sale" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="resumen">
        <NativeTabs.Trigger.Label>Resumen</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="inicio">
        <NativeTabs.Trigger.Label>Kiosco</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="productos">
        <NativeTabs.Trigger.Label>Productos</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="shippingbox.fill" md="inventory_2" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
