import { Store } from '@/lib/types';

interface Location {
    lat: number;
    lng: number;
}

export class RouteOptimizationService {
    // Haversine formula to calculate distance in km
    private static getDistance(loc1: Location, loc2: Location): number {
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(loc2.lat - loc1.lat);
        const dLng = this.deg2rad(loc2.lng - loc1.lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(loc1.lat)) *
            Math.cos(this.deg2rad(loc2.lat)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private static deg2rad(deg: number): number {
        return deg * (Math.PI / 180);
    }

    // Optimize route using Nearest Neighbor algorithm (Simple TSP)
    // Assumes starting from a fixed "Home" location (e.g., Sakai Station area)
    static optimizeRoute(stores: Store[], startLocation: Location = { lat: 34.5735, lng: 135.4678 }): Store[] {
        if (stores.length <= 1) return stores;

        const unvisited = [...stores];
        const path: Store[] = [];
        let currentLocation = startLocation;

        while (unvisited.length > 0) {
            let nearestStoreIndex = -1;
            let minDistance = Infinity;

            for (let i = 0; i < unvisited.length; i++) {
                const dist = this.getDistance(currentLocation, unvisited[i].location);
                if (dist < minDistance) {
                    minDistance = dist;
                    nearestStoreIndex = i;
                }
            }

            if (nearestStoreIndex !== -1) {
                const nextStore = unvisited[nearestStoreIndex];
                path.push(nextStore);
                currentLocation = nextStore.location;
                unvisited.splice(nearestStoreIndex, 1);
            }
        }

        return path;
    }
}
