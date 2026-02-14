import { Item, DailyTarget } from '@/lib/types';
import NutrientChart from './NutrientChart';
import { Recipe } from '@/services/RecipeService';

interface MenuProposal {
    mainDish: Item;
    sideDish: Item;
    totalCost: number;
    totalNutrition: DailyTarget;
    tags: string[];
    recipe: Recipe;
}

interface Props {
    menu: MenuProposal;
    target: DailyTarget;
    rank: number;
}

export default function MenuResult({ menu, target, rank }: Props) {
    return (
        <div className="card" style={{ borderLeft: rank === 1 ? '5px solid var(--primary-color)' : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>プラン #{rank}</h2>
                <span style={{ fontSize: '1.5em', fontWeight: 'bold', color: 'var(--success-color)' }}>
                    ¥{menu.totalCost}
                </span>
            </div>

            <div style={{ display: 'flex', gap: '5px', margin: '10px 0' }}>
                {menu.tags.map(tag => (
                    <span key={tag} style={{
                        background: 'var(--primary-color)',
                        fontSize: '0.8em',
                        padding: '2px 8px',
                        borderRadius: '12px'
                    }}>
                        {tag === "High Iron" ? "鉄分たっぷり" : tag === "Good Absorption" ? "吸収効率UP" : tag}
                    </span>
                ))}
            </div>

            <div style={{ margin: '15px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #333' }}>
                    <strong>主菜</strong>
                    <span>{menu.mainDish.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #333' }}>
                    <strong>副菜</strong>
                    <span>{menu.sideDish.name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #333' }}>
                    <strong>主食</strong>
                    <span>白米 (150g)</span>
                </div>
            </div>

            {/* Recipe Section */}
            <div style={{ background: '#222', padding: '10px', borderRadius: '6px', marginBottom: '15px' }}>
                <h4 style={{ margin: '0 0 5px 0', borderBottom: '1px solid #444' }}>📝 {menu.recipe.title} ({menu.recipe.time_min}分)</h4>
                <div style={{ fontSize: '0.9em', color: '#ccc' }}>
                    <p style={{ margin: '5px 0' }}><strong>材料:</strong> {menu.recipe.ingredients.join(', ')}</p>
                    <ol style={{ paddingLeft: '20px', margin: '5px 0' }}>
                        {menu.recipe.steps.map((step, i) => (
                            <li key={i}>{step}</li>
                        ))}
                    </ol>
                </div>
            </div>

            <NutrientChart current={menu.totalNutrition} target={target} />
        </div>
    );
}
