import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

export default function Map({ opportunities }) {
  // Load the Google Maps API
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: "YOUR_MAPS_KEY", // 🔑 Replace with your Maps API key
  });

  const center = { lat: 32.7266, lng: 74.8570 }; // Default center

  if (!isLoaded) return <p>Loading map...</p>;

  return (
    <GoogleMap
      mapContainerStyle={{ width: "100%", height: "400px" }}
      center={center}
      zoom={12}
    >
      {opportunities.map((opp) => (
        opp.locationLat && opp.locationLng ? (
          <Marker
            key={opp.id}
            position={{ lat: opp.locationLat, lng: opp.locationLng }}
            title={opp.title}
          />
        ) : null
      ))}
    </GoogleMap>
  );
}
