import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Geolocation } from '@capacitor/geolocation';
import 'leaflet.offline';
interface Bait {
    id: number;
    name: string;
    species: string;
    description: string;
    latitude: number;
    longitude: number;
    created_at: string;
    files: any[];
    relatos: any[];
}

interface MultiMarkerMapProps {
    baits: Bait[];
    show: true;
}

const MultiMarkerMap: React.FC<MultiMarkerMapProps> = ({ baits, show }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);

    useEffect(() => {
        const initMap = async () => {
            if (!mapRef.current) return;

            if (mapInstance.current) {
                mapInstance.current.remove(); // limpa instância anterior
            }

            const map = L.map(mapRef.current).setView([-0, -0], 10);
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

            if (show) {
                setTimeout(async () => {
                    const position = await Geolocation.getCurrentPosition();
                    const lat1 = position.coords.latitude;
                    const lng1 = position.coords.longitude;
                    const customIcon1 = new L.Icon({
                        iconUrl: '/images/human_marker.webp',
                        iconSize: [48, 48],
                        iconAnchor: [24, 48],
                    });
                    const marker1 = L.marker([lat1, lng1], {
                        icon: customIcon1,
                    }).addTo(map);

                    const interval = setInterval(async () => {
                        const position = await Geolocation.getCurrentPosition();
                        marker1.setLatLng([position.coords.latitude, position.coords.longitude]);
                    }, 5000);
                }, 300);
            }

            const bounds = L.latLngBounds([]);

            baits.forEach((bait) => {
                const customIcon = new L.Icon({
                    iconUrl: '/images/marker.webp',
                    iconSize: [48, 48],        // [largura, altura] em pixels
                    iconAnchor: [0, 0],      // ponto da imagem que aponta para a localização
                    shadowUrl: undefined,      // se quiser usar sombra padrão
                });
                const marker = L.marker([bait.latitude, bait.longitude], {
                    icon: customIcon,
                }).addTo(map).bindPopup(`<strong>${bait.name}</strong><br/>${bait.description || 'Sem descrição'}`);

                bounds.extend(marker.getLatLng());
            });

            if (baits.length > 0) {
                map.fitBounds(bounds, { padding: [20, 20] });
            }
        };
        initMap();
    }, [baits]);

    return (
        <div style={{ height: '300px', width: '100%', marginBottom: '30px' }}>
            <div ref={mapRef} style={{ height: '100%' }} />
        </div>
    );
};

export default MultiMarkerMap;
