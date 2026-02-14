import { Item, Nutrition, DailyTarget, UserProfile, Store } from '@/lib/types';
import { FlyerService, NutritionService } from './FlyerService';
import { RouteOptimizationService } from './RouteOptimizationService';
import { RecipeService, Recipe } from './RecipeService';

interface ScoredMenu {
    mainDish: Item;
    sideDish: Item;
    carb?: Item;
    totalCost: number;
    totalNutrition: DailyTarget;
    score: number;
    tags: string[];
    storeIds: string[]; // Track which stores are involved
    recipe: Recipe;
}

export class MenuEngine {

    static proposeMenus(profile: UserProfile, target: DailyTarget): ScoredMenu[] {
        const allItems = FlyerService.getAllItems();
        const stores = FlyerService.getStores();
        const nutritionMap = new Map<string, Nutrition>();

        allItems.forEach(item => {
            const nut = NutritionService.getNutrition(item.nutrition_id);
            if (nut) nutritionMap.set(item.nutrition_id, nut);
        });

        // Strategy based on Mode
        let proposals: ScoredMenu[] = [];

        if (profile.route_mode === 'single_store') {
            // Mode A: Single Store - Generate menus per store
            stores.forEach(store => {
                const storeItems = FlyerService.getItemsByStore(store.id);
                const storeMenus = this.generateCombinations(storeItems, nutritionMap, profile, target);
                proposals.push(...storeMenus);
            });
        } else {
            // Mode B: Price Priority - Global search
            // Calculate distance cost: 1km = 100 yen
            // Simplified: Assume Home -> Store -> Home
            // Ideally we optimize route first, but for menu generation we can approximate.
            proposals = this.generateCombinations(allItems, nutritionMap, profile, target);

            // Adjust score by distance cost
            // We will do this post-generation to keep combination logic simple
        }

        // Post-process: Calculate Distance Cost and Adjust Score
        const homeLoc = { lat: 34.5735, lng: 135.4678 }; // Default Home (Mock)

        proposals.forEach(p => {
            // Find unique stores for this menu
            const menuStores = Array.from(new Set(p.storeIds))
                .map(id => stores.find(s => s.id === id)!)
                .filter(Boolean);

            // Optimize Route for these stores
            const optimizedRoute = RouteOptimizationService.optimizeRoute(menuStores, homeLoc);

            // Calculate Total Distance (Home -> Store A -> Store B -> ... -> Last Store -> Home)
            // For simplicity, let's use a mock distance calculation for now.
            // In a real scenario, RouteOptimizationService.getDistance would be used.
            let totalTravelDistanceKm = 0;
            let currentLoc = homeLoc;

            optimizedRoute.forEach(store => {
                // Mock distance: Assume each leg is 1.5km on average
                // Or, if we had store coordinates, we'd calculate actual distance.
                // For this exercise, let's assume a fixed average distance per store visit.
                totalTravelDistanceKm += 1.5; // Average 1.5km per store visit
                currentLoc = store.location; // Update current location to the store's location
            });

            // Add distance back to home from the last store
            if (optimizedRoute.length > 0) {
                totalTravelDistanceKm += 1.5; // Average 1.5km back home
            }

            const distanceCost = totalTravelDistanceKm * 100; // 1km = 100 yen

            // Adjust totalCost and score
            p.totalCost += distanceCost;
            // Penalize score for travel cost. A higher cost means lower score.
            // We can subtract a portion of the distance cost from the score, or
            // re-evaluate the cost performance metric.
            // Let's subtract a direct penalty from the score.
            p.score -= distanceCost * 0.5; // Arbitrary penalty factor

            if (distanceCost > 0) {
                p.tags.push(`移動費: ${distanceCost}円`);
            }
        });

        // Re-Sort based on updated score
        return proposals.sort((a, b) => b.score - a.score).slice(0, 3);
    }

    private static generateCombinations(items: Item[], nutMap: Map<string, Nutrition>, profile: UserProfile, target: DailyTarget): ScoredMenu[] {
        const mains = items.filter(i => ['Meat', 'Fish', 'Egg', 'Soy'].includes(i.category));
        const sides = items.filter(i => ['Vegetable', 'Dairy'].includes(i.category));
        const riceNut = { energy: 252, protein: 3.8, fat: 0.5, carbs: 55.7, iron: 0.2, calcium: 5, vitamin_c: 0 };
        const riceCost = 30;

        const results: ScoredMenu[] = [];

        for (const main of mains) {
            const mainNut = nutMap.get(main.nutrition_id);
            if (!mainNut) continue;

            for (const side of sides) {
                const sideNut = nutMap.get(side.nutrition_id);
                if (!sideNut) continue;

                const totalCost = main.price + side.price + riceCost;
                if (totalCost > profile.budget_per_meal) continue;

                const currentNutrition: DailyTarget = {
                    energy: mainNut.energy * (main.amount_g || 100) / 100 + sideNut.energy * (side.amount_g || 100) / 100 + riceNut.energy,
                    protein: mainNut.protein * (main.amount_g || 100) / 100 + sideNut.protein * (side.amount_g || 100) / 100 + riceNut.protein,
                    fat: mainNut.fat * (main.amount_g || 100) / 100 + sideNut.fat * (side.amount_g || 100) / 100 + riceNut.fat,
                    carbs: mainNut.carbs * (main.amount_g || 100) / 100 + sideNut.carbs * (side.amount_g || 100) / 100 + riceNut.carbs,
                    iron: mainNut.iron * (main.amount_g || 100) / 100 + sideNut.iron * (side.amount_g || 100) / 100 + riceNut.iron,
                    calcium: mainNut.calcium * (main.amount_g || 100) / 100 + sideNut.calcium * (side.amount_g || 100) / 100 + riceNut.calcium,
                    vitamin_c: mainNut.vitamin_c * (main.amount_g || 100) / 100 + sideNut.vitamin_c * (side.amount_g || 100) / 100 + riceNut.vitamin_c,
                };

                let score = 0;
                const tags = [];

                // Single Store Bonus for Mode A implicitly handled by filtering, 
                // but for Mode B we might want to tag it?
                const uniqueStores = new Set([main.store_id, side.store_id]);
                if (uniqueStores.size === 1) {
                    score += 20;
                    tags.push("1店舗で揃う");
                }

                const proteinScore = (currentNutrition.protein / target.protein) * 100;
                score += Math.min(proteinScore, 100);

                const ironScore = (currentNutrition.iron / target.iron) * 100;
                score += Math.min(ironScore, 100) * 2.0;

                if (currentNutrition.iron >= target.iron * 0.8) tags.push("鉄分たっぷり");
                if (currentNutrition.iron > 3 && currentNutrition.vitamin_c > 50) {
                    score += 50;
                    tags.push("吸収効率UP");
                }

                // Cost Performance score
                const cospa = (currentNutrition.protein + currentNutrition.iron) / totalCost;
                score += cospa * 1000;

                // Mode B Penalty Calculation placeholder (simplistic)
                // If Price Priority, we penalize by distance in the outer loop, 
                // but here we can penalize roughly by 'number of stores'
                if (profile.route_mode === 'price_priority') {
                    if (uniqueStores.size > 1) {
                        // Assume 1km travel between stores = -100 score (approx)
                        score -= 50;
                    }
                }

                const recipe = RecipeService.generateRecipe(main, side, profile.family_size);

                results.push({
                    mainDish: main,
                    sideDish: side,
                    totalCost,
                    totalNutrition: currentNutrition,
                    score,
                    tags,
                    storeIds: [main.store_id, side.store_id],
                    recipe
                });
            }
        }
        return results;
    }
}
