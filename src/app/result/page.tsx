'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import MenuResult from '../components/MenuResult';
import RouteMap from '../components/RouteMap';
import { DailyTarget, UserProfile, Store } from '@/lib/types';
import { RouteOptimizationService } from '@/services/RouteOptimizationService';
import { FlyerService } from '@/services/FlyerService';

export default function ResultPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<{ target: DailyTarget; menus: any[] } | null>(null);

    useEffect(() => {
        const fetchMenu = async () => {
            const profileJson = localStorage.getItem('userProfile');
            if (!profileJson) {
                router.push('/');
                return;
            }

            const profile: UserProfile = JSON.parse(profileJson);

            try {
                const res = await fetch('/api/propose', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(profile),
                });

                if (!res.ok) throw new Error('API Error');

                const result = await res.json();
                setData(result);
            } catch (e) {
                console.error(e);
                alert('メニューの計算に失敗しました');
            } finally {
                setLoading(false);
            }
        };

        fetchMenu();
    }, [router]);

    if (loading) return <div className="container"><p>栄養計算中...</p></div>;
    if (!data || !data.menus) return <div className="container"><p>メニューが見つかりませんでした。</p></div>;

    return (
        <div className="container">
            <button onClick={() => router.push('/')} style={{ background: 'transparent', color: '#888', marginBottom: '20px', fontSize: '16px' }}>
                &larr; 入力に戻る
            </button>

            <h1 className="title">おすすめ献立</h1>

            <div style={{ marginBottom: '20px', padding: '15px', background: '#333', borderRadius: '8px' }}>
                <h3 style={{ margin: '0 0 10px 0', color: 'var(--secondary-color)' }}>目標栄養摂取量</h3>
                <p style={{ margin: 0, fontSize: '0.9em' }}>
                    本日のトレーニング内容に基づき、<br />
                    <strong>鉄分 {data.target.iron}mg</strong>、
                    <strong>たんぱく質 {data.target.protein}g</strong> <br />
                    の摂取を目標にします。
                </p>
            </div>

            {data.menus.length > 0 && (
                <div style={{ marginBottom: '30px' }}>
                    <h2 className="title" style={{ fontSize: '1.5rem', textAlign: 'left' }}>最適なお買い物ルート</h2>
                    <RouteMap route={RouteOptimizationService.optimizeRoute(
                        // Get unique stores from the top menu
                        Array.from(new Set([data.menus[0].mainDish.store_id, data.menus[0].sideDish.store_id]))
                            .map(id => FlyerService.getStores().find(s => s.id === id) as Store)
                    )} />
                </div>
            )}

            {data.menus.map((menu: any, index: number) => (
                <MenuResult key={index} menu={menu} target={data.target} rank={index + 1} />
            ))}
        </div>
    );
}
