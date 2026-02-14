import { Item } from '@/lib/types';

export interface Recipe {
    title: string;
    ingredients: string[];
    steps: string[];
    time_min: number;
}

export class RecipeService {
    static generateRecipe(main: Item, side: Item, familySize: number): Recipe {
        const scale = (amount: string) => {
            // Simple heuristic to scale text amounts if possible, 
            // but for now we'll just append (x people) in the UI or keep it simple.
            return amount; // Placeholder for complex scaling logic
        };

        let title = `${main.name}と${side.name}の定食`;
        let steps: string[] = [];
        let time = 20;

        // 1. Generate Main Dish Recipe
        if (main.category === 'Meat') {
            title = `${main.name}のスタミナ炒め`;
            steps.push(`${main.name}を一口大に切る。`);
            steps.push(`フライパンで${main.name}を炒め、火が通ったら${side.name}（の一部）を加えてさっと合わせる。`);
            steps.push(`塩コショウ、醤油で味を調えて完成。`);
            time = 15;
        } else if (main.category === 'Fish') {
            title = `${main.name}の香草焼き`;
            steps.push(`${main.name}に塩を振り、水分を拭き取る。`);
            steps.push(`オリーブオイルで${main.name}を皮目から焼く。`);
            steps.push(`裏返して火を通し、完成。`);
            time = 20;
        } else {
            // Generic
            title = `${main.name}の簡単調理`;
            steps.push(`${main.name}を食べやすい大きさに切る。`);
            steps.push(`加熱して、お好みの味付けで仕上げる。`);
        }

        // 2. Generate Side Dish Recipe
        if (side.category === 'Vegetable') {
            steps.push(`【副菜】${side.name}は洗ってざく切りにする。`);
            steps.push(`耐熱容器に入れ、レンジで2分加熱する。`);
            steps.push(`かつお節とポン酢をかけて「${side.name}のお浸し」にする。`);
        } else {
            steps.push(`【副菜】${side.name}を添える。`);
        }

        return {
            title,
            ingredients: [
                `${main.name} x ${familySize}`,
                `${side.name} x ${familySize}`,
                `ご飯 x ${familySize}`,
                `調味料（塩、コショウ、醤油など）`
            ],
            steps,
            time_min: time
        };
    }
}
