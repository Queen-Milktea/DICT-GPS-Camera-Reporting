import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

type Props = {
  lat: number;
  lng: number;
};

export function LiveTrackingMap({ lat, lng }: Props) {
  const uri = useMemo(() => {
    const latDelta = 0.0035;
    const lngDelta = 0.005;
    const bbox = `${lng - lngDelta},${lat - latDelta},${lng + lngDelta},${lat + latDelta}`;
    const params = new URLSearchParams({
      bbox,
      layer: 'mapnik',
      marker: `${lat},${lng}`,
    });
    return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
  }, [lat, lng]);

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri }}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  webview: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});

