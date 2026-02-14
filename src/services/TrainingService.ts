import trainingData from '@/data/training.json';
import { Training, UserProfile, DailyTarget } from '@/lib/types';

export class TrainingService {
    private static readonly BASE_METABOLIC_RATE_FACTOR = 22; // approx kcal/kg for women
    private static readonly PROTEIN_BASE_G_PER_KG = 1.2;
    private static readonly IRON_BASE_MG = 10.5; // menstruation consideration
    private static readonly CALCIUM_BASE_MG = 650;

    static calculateDailyTarget(profile: UserProfile): DailyTarget {
        const { weight_kg, training } = profile;

        // 1. Base Requirements (Sedentary)
        let energy = weight_kg * this.BASE_METABOLIC_RATE_FACTOR * 1.2; // 1.2 activity factor for daily life
        let protein = weight_kg * this.PROTEIN_BASE_G_PER_KG;
        let iron = this.IRON_BASE_MG;
        let calcium = this.CALCIUM_BASE_MG;
        let vitamin_c = 100; // Base immunity

        // 2. Training Adjustments
        if (training && training.training_id) {
            const trainType = trainingData.find(t => t.id === training.training_id);

            if (trainType) {
                // Energy Burn: METs * Weight * Time(hours)
                let durationHours = 0;
                if (training.duration_min) {
                    durationHours = training.duration_min / 60;
                } else if (training.distance_km) {
                    // Approx speed based on METs or type? 
                    // Simplified: 1km run ~= 1kcal/kg regardless of speed works well for running
                    // Energy = distance * weight
                    const kcalBurn = training.distance_km * weight_kg;
                    energy += kcalBurn;
                }

                if (durationHours > 0) {
                    const kcalBurn = trainType.mets * weight_kg * durationHours;
                    energy += kcalBurn;
                }

                // Nutrient Multipliers for Athletes
                // High impact (Running) destroys Red Blood Cells -> Iron needed
                // Muscle repair -> Protein needed
                protein *= trainType.nutrient_burn_factor.protein;
                iron *= trainType.nutrient_burn_factor.iron;
                calcium *= trainType.nutrient_burn_factor.calcium;

                // Vitamin C helps Iron absorption and recovery
                if (trainType.mets > 8) {
                    vitamin_c += 100; // Add extra for high intensity
                }
            }
        }

        // Safety/Recovery Margins
        return {
            energy: Math.round(energy),
            protein: Math.round(protein),
            fat: Math.round(energy * 0.25 / 9), // 25% of energy from fat
            carbs: Math.round(energy * 0.55 / 4), // 55% of energy from carbs
            iron: parseFloat(iron.toFixed(1)),
            calcium: Math.round(calcium),
            vitamin_c: Math.round(vitamin_c)
        };
    }

    static getTrainingOptions(): Training[] {
        return trainingData as unknown as Training[]; // Cast json
    }
}
