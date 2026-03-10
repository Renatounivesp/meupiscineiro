import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const reward = await prisma.reward.findUnique({
            where: { id },
        });
        if (!reward) return NextResponse.json({ error: 'Prêmio não encontrado' }, { status: 404 });
        return NextResponse.json(reward);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao buscar prêmio' }, { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const body = await req.json();
        const reward = await prisma.reward.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                pointCost: body.pointCost,
            },
        });
        return NextResponse.json(reward);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao atualizar prêmio' }, { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        await prisma.reward.delete({
            where: { id },
        });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao excluir prêmio' }, { status: 500 });
    }
}
