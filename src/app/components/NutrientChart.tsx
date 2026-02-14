import { DailyTarget } from '@/lib/types';

interface Props {
    current: DailyTarget;
    target: DailyTarget;
}

export default function NutrientChart({ current, target }: Props) {
    const renderBar = (label: string, value: number, max: number, unit: string, color: string) => {
        const percentage = Math.min((value / max) * 100, 100);
        return (
            <div style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em' }}>
                    <span>{label}</span>
                    <span>{value} / {max} {unit}</span>
                </div>
                <div style={{ background: '#333', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                    <div
                        style={{
                            width: `${percentage}%`,
                            background: color,
                            height: '100%',
                            transition: 'width 1s ease-in-out'
                        }}
                    />
                </div>
            </div>
        );
    };

    return (
        <div className="card">
            <h3 style={{ borderBottom: '1px solid #444', paddingBottom: '10px', marginBottom: '15px' }}>
                栄養バランス
            </h3>
            {renderBar('エネルギー', current.energy, target.energy, 'kcal', '#00e5ff')}
            {renderBar('たんぱく質', current.protein, target.protein, 'g', '#ff4081')}
            {renderBar('鉄分', current.iron, target.iron, 'mg', '#ffeb3b')} {/* Yellow for caution/iron */}
            {renderBar('カルシウム', current.calcium, target.calcium, 'mg', '#00e676')}
        </div>
    );
}
