import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const shop = await prisma.shop.findUnique({
            where: { id },
        });
        return NextResponse.json(shop);
    } catch (error) {
        return NextResponse.json({ error: 'Loja não encontrada' }, { status: 404 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const body = await req.json();

        const updateData: any = {};
        if (body.name !== undefined) updateData.name = body.name;
        if (body.slug !== undefined) updateData.slug = body.slug;
        if (body.primaryColor !== undefined) updateData.primaryColor = body.primaryColor;
        if (body.secondaryColor !== undefined) updateData.secondaryColor = body.secondaryColor;
        if (body.isActive !== undefined) updateData.isActive = body.isActive;
        if (body.logoUrl !== undefined) updateData.logoUrl = body.logoUrl;
        if (body.ownerAvatarUrl !== undefined) updateData.ownerAvatarUrl = body.ownerAvatarUrl;
        if (body.pointExchangeRate !== undefined) {
            updateData.pointExchangeRate = parseFloat(body.pointExchangeRate.toString());
        }

        const shop = await prisma.shop.update({
            where: { id },
            data: updateData
        });
        return NextResponse.json(shop);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao atualizar loja' }, { status: 500 });
    }
}
