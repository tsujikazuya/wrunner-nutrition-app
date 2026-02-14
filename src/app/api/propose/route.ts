import { NextResponse } from 'next/server';
import { TrainingService } from '@/services/TrainingService';
import { MenuEngine } from '@/services/MenuEngine';
import { UserProfile } from '@/lib/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const profile: UserProfile = body;

        // 1. Calculate Targets
        const target = TrainingService.calculateDailyTarget(profile);

        // 2. Generate Menus
        const menus = MenuEngine.proposeMenus(profile, target);

        return NextResponse.json({
            target,
            menus
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to generate menu' }, { status: 500 });
    }
}
