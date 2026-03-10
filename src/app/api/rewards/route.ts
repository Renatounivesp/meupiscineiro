import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const rewards = await prisma.reward.findMany();
        return NextResponse.json(rewards);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao buscar prêmios' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name, description, pointCost, shopId } = await req.json();
        const reward = await prisma.reward.create({
            data: { name, description, pointCost, shopId }
        });
        return NextResponse.json(reward);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao criar prêmio' }, { status: 500 });
    }
}
