import { getPrayerTimes, getWeather, locationFromHeaders } from "@/lib/local";

// Weather and prayer times for wherever the visitor is (from their IP, via Vercel's headers).
export async function GET(request) {
  const location = locationFromHeaders(request.headers);
  const [weather, prayer] = await Promise.all([
    getWeather(location.lat, location.lon),
    getPrayerTimes(location.lat, location.lon, location.country),
  ]);

  return Response.json(
    { location: { city: location.city, country: location.country, detected: location.detected }, weather, prayer },
    // Per visitor, so only the browser may cache it.
    { headers: { "Cache-Control": "private, max-age=600" } }
  );
}
