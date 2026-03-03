export function buildStaticMapUrl(lat: number, lng: number) {
  const key = process.env.EXPO_PUBLIC_GOOGLE_STATIC_MAPS_API_KEY;
  if (!key) return null;

  const params = new URLSearchParams({
    center: `${lat},${lng}`,
    zoom: '15',
    size: '300x140',
    maptype: 'roadmap',
    markers: `color:red|${lat},${lng}`,
    key,
  });

  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}