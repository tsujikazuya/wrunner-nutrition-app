import nutritionData from '@/data/nutrition.json';
import storesData from '@/data/stores.json';
import itemsData from '@/data/items.json';
import { Nutrition, Store, Item } from '@/lib/types';

export class FlyerService {
    static getStores(): Store[] {
        return storesData;
    }

    static getItemsByStore(storeId: string): Item[] {
        return itemsData.filter(item => item.store_id === storeId);
    }

    static getAllItems(): Item[] {
        return itemsData;
    }
}

export class NutritionService {
    static getNutrition(nutritionId: string): Nutrition | undefined {
        return nutritionData.find(n => n.id === nutritionId);
    }

    static getAllNutrition(): Nutrition[] {
        return nutritionData;
    }
}
