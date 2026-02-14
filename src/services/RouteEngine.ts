import { Store } from '@/lib/types';
import storesData from '@/data/stores.json';

export class RouteEngine {
    static getRoute(selectedStores: string[]): Store[] {
        // Simple mock: just return the stores in order for now
        // Future: Solve TSP (Traveling Salesman)
        return storesData.filter(s => selectedStores.includes(s.id));
    }
}
