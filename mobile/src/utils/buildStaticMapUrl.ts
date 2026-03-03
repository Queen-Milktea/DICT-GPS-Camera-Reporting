export function buildStaticMapUrl(lat: number, lng: number) {
  const params = new URLSearchParams({
    ll: `${lng},${lat}`,
    z: '15',
    size: '450,250',
    l: 'map',
    pt: `${lng},${lat},pm2rdm`,
    lang: 'en_US',
  });

  return `https://static-maps.yandex.ru/1.x/?${params.toString()}`;
}
