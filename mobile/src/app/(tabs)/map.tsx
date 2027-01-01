import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { LAND_PATH, MAP_HEIGHT, MAP_WIDTH } from '../../data/worldMap';
import { deedsByCity } from '../../lib/deeds';
import { useDeeds } from '../../lib/DeedsContext';
import { cityKey, cityLabel } from '../../lib/places';
import { useTheme } from '../../lib/theme';

export default function MapScreen() {
  const t = useTheme();
  const { deeds } = useDeeds();
  const places = deedsByCity(deeds);
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={[styles.map, { borderColor: t.border }]} aria-hidden importantForAccessibility="no-hide-descendants">
        <Svg width="100%" height="100%" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
          <Rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={t.selected} />
          <Path d={LAND_PATH} fill={t.card} stroke={t.border} strokeWidth={0.4} />
          {[...places].reverse().map(({ city, count }) => (
            <Circle
              key={cityKey(city)}
              cx={city.lng + 180}
              cy={85 - city.lat}
              r={Math.min(3 + Math.sqrt(count), 9)}
              fill={t.primary}
              fillOpacity={0.8}
              stroke={t.card}
              strokeWidth={0.8}
            />
          ))}
        </Svg>
      </View>
      <Text accessibilityRole="header" style={{ color: t.text, fontSize: 20, fontWeight: '700' }}>
        Cities where you did good
      </Text>
      {places.length === 0 ? (
        <Text style={{ color: t.muted, fontSize: 16 }}>Add a city to a deed you have done, and it will appear here.</Text>
      ) : (
        places.map(({ city, count }) => (
          <View key={cityKey(city)} accessible style={[styles.row, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={{ color: t.text, fontSize: 17, flex: 1 }}>{cityLabel(city)}</Text>
            <Text style={{ color: t.muted, fontSize: 17 }}>{count === 1 ? '1 deed' : `${count} deeds`}</Text>
          </View>
        ))
      )}
      <Text style={{ color: t.muted, fontSize: 15 }}>
        Only you can see this map. It shows cities, never addresses. City data from GeoNames.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 12 },
  map: { width: '100%', aspectRatio: MAP_WIDTH / MAP_HEIGHT, borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', borderWidth: 1, borderRadius: 14, padding: 16, gap: 12 },
});
