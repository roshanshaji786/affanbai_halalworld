// Political-map style colours for the globe's land dots, taken from the Halal World world map artwork.
export const MAP_COLOURS = ['#c2186b', '#6bcee0', '#9cc493', '#ff5f8f', '#ff1a9c', '#ecd335', '#ff8a66', '#45b3ad', '#a866a4'];

/** Stable colour for a land point: neighbouring points share a colour, like countries on a map. */
export function mapColour(lat: number, lon: number) {
  const a = Math.floor((lat + 90 + 4 * Math.sin(lon / 17)) / 9);
  const b = Math.floor((lon + 180 + 5 * Math.sin(lat / 13)) / 11);
  const h = Math.abs((a * 73856093) ^ (b * 19349663)) % MAP_COLOURS.length;
  return MAP_COLOURS[h];
}
