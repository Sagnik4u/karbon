import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';

const createGroupSchema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
});

const addParticipantSchema = z.object({
    name: z.string().min(1),
    email: z.string().email().optional(), // For linking to user
});

export const createGroup = async (req: Request, res: Response) => {
    try {
        const { name, description } = createGroupSchema.parse(req.body);
        // @ts-ignore
        const userId = req.userId as string;

        const group = await prisma.group.create({
            data: {
                name,
                description,
                creatorId: userId,
                participants: {
                    create: {
                        name: 'You', // Creator is automatically a participant
                        userId: userId,
                    },
                },
            },
            include: {
                participants: true,
            },
        });

        res.status(201).json(group);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: (error as any).errors });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getGroups = async (req: Request, res: Response) => {
    // @ts-ignore
    const userId = req.userId as string;
    const groups = await prisma.group.findMany({
        where: {
            participants: {
                some: {
                    userId: userId,
                },
            },
        },
        include: {
            participants: true,
            _count: {
                select: { expenses: true },
            },
        },
    });
    res.json(groups);
};

export const getGroup = async (req: Request, res: Response) => {
    const { id } = req.params;
    const group = await prisma.group.findUnique({
        where: { id: String(id) },
        include: {
            participants: true,
            expenses: {
                include: {
                    payer: true,
                    splits: true,
                },
                orderBy: { date: 'desc' },
            },
        },
    });
    if (!group) return res.status(404).json({ error: 'Group not found' });
    res.json(group);
};

export const addParticipant = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const { name, email } = addParticipantSchema.parse(req.body);

        let userId = null;
        if (email) {
            const user = await prisma.user.findUnique({ where: { email } });
            if (user) userId = user.id;
        }

        const participant = await prisma.participant.create({
            data: {
                name,
                groupId: String(id),
                userId,
            },
        });

        res.status(201).json(participant);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: (error as any).errors });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteGroup = async (req: Request, res: Response) => {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.userId as string;

    const group = await prisma.group.findUnique({ where: { id: String(id) } });
    if (!group) return res.status(404).json({ error: 'Group not found' });

    if (group.creatorId !== userId) {
        return res.status(403).json({ error: 'Only the creator can delete the group' });
    }

    await prisma.group.delete({ where: { id: String(id) } });
    res.json({ message: 'Group deleted' });
};

export const getGroupExpenses = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { search, participantId, startDate, endDate, minAmount, maxAmount } = req.query;

    const whereClause: any = {
        groupId: String(id),
    };

    if (search) {
        whereClause.description = { contains: String(search), mode: 'insensitive' };
    }

    if (participantId) {
        whereClause.OR = [
            { payerId: String(participantId) },
            { splits: { some: { participantId: String(participantId) } } },
        ];
    }

    if (startDate || endDate) {
        whereClause.date = {};
        if (startDate) whereClause.date.gte = new Date(String(startDate));
        if (endDate) whereClause.date.lte = new Date(String(endDate));
    }

    if (minAmount || maxAmount) {
        whereClause.amount = {};
        if (minAmount) whereClause.amount.gte = Number(minAmount);
        if (maxAmount) whereClause.amount.lte = Number(maxAmount);
    }

    const expenses = await prisma.expense.findMany({
        where: whereClause,
        include: {
            payer: true,
            splits: {
                include: { participant: true },
            },
        },
        orderBy: { date: 'desc' },
    });

    res.json(expenses);
};
