import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import type { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';

type ContactMapProps = {
  center: LatLngExpression;
  zoom?: number;
  label?: string;
  className?: string;
  height?: number | string;
};

export default function ContactMap({
  center,
  zoom = 15,
  label,
  className,
  height = 360,
}: ContactMapProps) {
  const h = typeof height === 'number' ? `${height}px` : height;

  return (
    <div className={className} style={{ height: h, width: '100%' }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
        className="contact-map__container">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap-Mitwirkende"
        />
        <CircleMarker
          center={center}
          radius={10}
          pathOptions={{ color: '#b31d1d', weight: 2 }}
          fillOpacity={0.9}>
          {label ? <Popup>{label}</Popup> : null}
        </CircleMarker>
      </MapContainer>
    </div>
  );
}
