import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Geolocation } from '@capacitor/geolocation';
import 'leaflet.offline';

interface LeafletMapProps {
    initialLat?: number;
    initialLng?: number;
    draggable?: boolean;
    watchPosition?: boolean;
    show?: boolean;
    onPositionChange?: (lat: number, lng: number) => void;
}

const LeafletMap: React.FC<LeafletMapProps> = ({
    initialLat,
    initialLng,
    draggable = true,
    watchPosition = false,
    show = false,
    onPositionChange,
}) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);
    const watchIdRef = useRef<string | null>(null);
    const userInteracted = useRef<boolean>(false);

    useEffect(() => {
        const initMap = async () => {
            if (!mapRef.current || mapInstance.current) return;

            let lat = initialLat;
            let lng = initialLng;

            // Se não passou coordenadas, pega do GPS
            if (lat === undefined || lng === undefined) {
                try {
                    const position = await Geolocation.getCurrentPosition();
                    lat = position.coords.latitude;
                    lng = position.coords.longitude;
                } catch (err) {
                    console.error('Erro ao obter localização:', err);
                    lat = 0;
                    lng = 0;
                }
            }

            const map = L.map(mapRef.current).setView([lat, lng], 16);
            mapInstance.current = map;

            const offlineLayer = (L as any).tileLayer.offline(
                'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                {
                    subdomains: ['a', 'b', 'c'],
                    attribution: '&copy; OpenStreetMap contributors'
                }
            );

            // Controle para salvar tiles offline
            const control = (L as any).control.savetiles(offlineLayer, {
                zoomLevels: [13, 14, 15],
                confirm: function (layer: any, success: any, failure: any) {
                    success();
                }
            });

            offlineLayer.addTo(map);
            control.addTo(map);

            map.once('load', () => {
                if (typeof (control as any)._saveTiles === 'function') {
                    (control as any)._saveTiles();
                } else {
                    const btn = (control as any)._container?.querySelector('a .savetiles');
                    (btn as HTMLAnchorElement)?.click?.();
                }
            });



            //Adiciona marcador de onde o usuário está
            if (show) {
                setTimeout(async () => {
                    const position = await Geolocation.getCurrentPosition();
                    const lat1 = position.coords.latitude;
                    const lng1 = position.coords.longitude;
                    const customIcon2 = new L.Icon({
                        iconUrl: '/images/human_marker.webp',
                        iconSize: [48, 48],
                        iconAnchor: [24, 48],
                    });
                    const marker2 = L.marker([lat1, lng1], {
                        icon: customIcon2,
                    }).addTo(map);
                }, 300);
            }

            const customIcon = new L.Icon({
                iconUrl: '/images/marker.webp',
                iconSize: [48, 48],
                iconAnchor: [24, 48],
            });

            const marker = L.marker([lat, lng], {
                icon: customIcon,
                draggable,
            }).addTo(map);

            markerRef.current = marker;

            // Envia localização inicial
            onPositionChange?.(lat, lng);

            // Arraste do marcador
            if (draggable) {

                // Clique no mapa
                map.on('click', (e: L.LeafletMouseEvent) => {
                    userInteracted.current = true;
                    marker.setLatLng(e.latlng);
                    onPositionChange?.(e.latlng.lat, e.latlng.lng);
                });

                marker.on('dragstart', () => {
                    userInteracted.current = true;
                });

                marker.on('dragend', () => {
                    const pos = marker.getLatLng();
                    onPositionChange?.(pos.lat, pos.lng);
                });
            }

            // Geolocalização em tempo real
            if (watchPosition) {
                watchIdRef.current = await Geolocation.watchPosition({}, (newPos, err) => {
                    if (err || !newPos) return;
                    if (userInteracted.current) return;

                    const newLat = newPos.coords.latitude;
                    const newLng = newPos.coords.longitude;

                    marker.setLatLng([newLat, newLng]);
                    map.setView([newLat, newLng]);
                    onPositionChange?.(newLat, newLng);
                });
            }
        };

        initMap();
        return () => {
            if (watchIdRef.current) {
                Geolocation.clearWatch({ id: watchIdRef.current });
            }
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, [initialLat, initialLng, draggable, watchPosition]);

    return (
        <div style={{ height: '300px', width: '100%' }}>
            <div ref={mapRef} style={{ height: '100%' }} />
        </div>
    );
};

export default LeafletMap;
