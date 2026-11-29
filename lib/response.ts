import type { Config } from "./config.js";
import type { Coordinates, RankedStation } from "./rank.js";

export const googleMapsAppUrl = ({ lat, lon }: Coordinates) =>
  `comgooglemaps://?daddr=${lat},${lon}&directionsmode=bicycling`;

export const googleMapsWebUrl = ({ lat, lon }: Coordinates) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lon}`)}&travelmode=bicycling`;

export const label = (station: RankedStation) =>
  `${station.name} · ${station.distance}m · ${station.openDocks} docks`;

export const buildResponse = (stations: RankedStation[], config: Config) => {
  const results = stations.map((station) => ({
    label: label(station),
    name: station.name,
    distance: station.distance,
    openDocks: station.openDocks,
    lat: station.lat,
    lon: station.lon,
    mapsUrl: googleMapsAppUrl(station),
    webUrl: googleMapsWebUrl(station),
  }));

  return {
    count: results.length,
    message:
      results.length > 0
        ? `${results.length} station${results.length === 1 ? "" : "s"} found`
        : `No stations with ${config.minOpenDocks}+ open docks within ${config.radiusMeters}m`,
    choices: results.map((r) => r.label),
    links: Object.fromEntries(results.map((r) => [r.label, r.mapsUrl])),
    stations: results,
  };
};
