'use client';

import { GoogleMap, LoadScript, Marker, Polyline } from '@react-google-maps/api';
import { Store } from '@/lib/types';
import { useMemo } from 'react';

interface Props {
    route: Store[];
}

const containerStyle = {
    width: '100%',
    height: '300px',
    borderRadius: '8px'
};

// Default center (Sakai)
const defaultCenter = {
    lat: 34.5735,
    lng: 135.4839
};

export default function RouteMap({ route }: Props) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const path = useMemo(() => {
        return route.map(store => store.location);
    }, [route]);

    if (!apiKey) {
        return (
            <div style={{ ...containerStyle, background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
                <div style={{ textAlign: 'center' }}>
                    <p>Google Maps API Key is missing.</p>
                    <p style={{ fontSize: '0.8em' }}>Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local</p>
                    <div style={{ marginTop: '10px', textAlign: 'left', background: '#222', padding: '10px' }}>
                        <strong>Proposed Route:</strong>
                        <ol>
                            {route.map(s => <li key={s.id}>{s.name}</li>)}
                        </ol>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <LoadScript googleMapsApiKey={apiKey}>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={route[0]?.location || defaultCenter}
                zoom={13}
            >
                {route.map((store, index) => (
                    <Marker
                        key={store.id}
                        position={store.location}
                        label={(index + 1).toString()}
                    />
                ))}
                <Polyline
                    path={path}
                    options={{
                        strokeColor: "#ff4081",
                        strokeOpacity: 0.8,
                        strokeWeight: 4,
                    }}
                />
            </GoogleMap>
        </LoadScript>
    );
}
