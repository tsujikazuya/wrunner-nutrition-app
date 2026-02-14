'use client';

import { useState, useEffect } from 'react';
import { Training, UserProfile } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface Props {
    trainingOptions: Training[];
}

export default function InputForm({ trainingOptions }: Props) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<UserProfile>({
        weight_kg: 50,
        family_size: 1,
        budget_per_meal: 800,
        cooking_time_limit_min: 30,
        address: '堺市堺区', // Default
        route_mode: 'single_store', // Default
        training: {
            training_id: 't1',
            distance_km: 5
        }
    });

    useEffect(() => {
        // Load from localStorage if available
        const saved = localStorage.getItem('userProfile');
        if (saved) {
            try {
                setFormData(JSON.parse(saved));
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        localStorage.setItem('userProfile', JSON.stringify(formData));
        router.push('/result');
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name.startsWith('training.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                training: {
                    ...prev.training!,
                    [field]: field === 'training_id' ? value : Number(value)
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: name === 'address' || name === 'route_mode' ? value : Number(value)
            }));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="card">
            <div className="input-group">
                <label>住所 (郵便番号可)</label>
                <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="例: 堺市堺区..."
                />
            </div>

            <div className="input-group">
                <label>体重 (kg)</label>
                <input
                    type="number"
                    name="weight_kg"
                    value={formData.weight_kg}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="input-group">
                <label>1食の予算 (円)</label>
                <input
                    type="number"
                    name="budget_per_meal"
                    value={formData.budget_per_meal}
                    onChange={handleChange}
                    step={100}
                />
            </div>

            <div className="input-group">
                <label>調理時間の上限 (分)</label>
                <input
                    type="range"
                    name="cooking_time_limit_min"
                    min="10"
                    max="60"
                    step="5"
                    value={formData.cooking_time_limit_min}
                    onChange={handleChange}
                />
                <span style={{ float: 'right', fontSize: '0.8em' }}>{formData.cooking_time_limit_min} 分</span>
            </div>

            <div className="input-group">
                <label>買い物モード</label>
                <div style={{ display: 'flex', gap: '15px', marginTop: '5px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'white' }}>
                        <input
                            type="radio"
                            name="route_mode"
                            value="single_store"
                            checked={formData.route_mode === 'single_store'}
                            onChange={handleChange}
                            style={{ width: 'auto', marginRight: '5px' }}
                        />
                        1店舗完結
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'white' }}>
                        <input
                            type="radio"
                            name="route_mode"
                            value="price_priority"
                            checked={formData.route_mode === 'price_priority'}
                            onChange={handleChange}
                            style={{ width: 'auto', marginRight: '5px' }}
                        />
                        価格優先
                    </label>
                </div>
            </div>

            <hr style={{ borderColor: '#333', margin: '20px 0' }} />
            <h3 style={{ fontSize: '1.1em', marginBottom: '15px', color: 'var(--secondary-color)' }}>今日のトレーニング</h3>

            <div className="input-group">
                <label>トレーニング内容</label>
                <select
                    name="training.training_id"
                    value={formData.training?.training_id}
                    onChange={handleChange}
                >
                    {trainingOptions.map(t => (
                        <option key={t.id} value={t.id}>{t.name} (METs {t.mets})</option>
                    ))}
                </select>
            </div>

            <div className="input-group">
                <label>走行距離 (km)</label>
                <input
                    type="number"
                    name="training.distance_km"
                    value={formData.training?.distance_km}
                    onChange={handleChange}
                    step={0.5}
                />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? '計算中...' : '献立を提案する'}
            </button>
        </form>
    );
}
