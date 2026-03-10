import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const shops = await prisma.shop.findMany({
            include: {
                _count: {
                    select: { customers: true }
                }
            }
        });
        return NextResponse.json(shops);
    } catch (error) {
        console.error('API Error /api/shops:', error);
        return NextResponse.json({ error: 'Falha ao buscar lojas' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const trialEndsAt = new Date();
        trialEndsAt.setDate(trialEndsAt.getDate() + 40);

        const shop = await prisma.shop.create({
            data: {
                name: body.name,
                slug: body.slug,
                email: body.email,
                password: body.password || 'temporary',
                primaryColor: body.primaryColor || '#6366f1',
                secondaryColor: body.secondaryColor || '#ec4899',
                trialEndsAt: trialEndsAt,
            }
        });
        return NextResponse.json(shop);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao criar loja' }, { status: 500 });
    }
}
