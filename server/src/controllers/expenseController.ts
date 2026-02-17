import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';

const splitSchema = z.object({
    participantId: z.string(),
    amount: z.number(),
});

const createExpenseSchema = z.object({
    description: z.string().min(1, 'Description is required'),
    amount: z.number().positive('Amount must be positive'),
    date: z.string().optional(), // ISO string
    payerId: z.string(),
    groupId: z.string(),
    splits: z.array(splitSchema).min(1, 'At least one split is required'),
});

export const createExpense = async (req: Request, res: Response) => {
    try {
        const { description, amount, date, payerId, groupId, splits } = createExpenseSchema.parse(req.body);

        // Verify payer exists
        const payer = await prisma.participant.findUnique({ where: { id: payerId } });
        if (!payer) {
            return res.status(404).json({ error: 'Payer not found' });
        }

        // Verify group exists
        const group = await prisma.group.findUnique({ where: { id: groupId } });
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        // Verify total splits equal amount
        const totalSplit = splits.reduce((sum, split) => sum + split.amount, 0);
        if (Math.abs(totalSplit - amount) > 0.01) {
            return res.status(400).json({
                error: 'Split amounts do not match total amount',
                details: { expected: amount, actual: totalSplit }
            });
        }

        const expense = await prisma.expense.create({
            data: {
                description,
                amount,
                date: date ? new Date(date) : new Date(),
                payerId,
                groupId,
                splits: {
                    create: splits.map(split => ({
                        participantId: split.participantId,
                        amount: split.amount,
                    })),
                },
            },
            include: {
                splits: true,
                payer: true,
            },
        });

        res.status(201).json(expense);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: (error as any).errors
            });
        }
        console.error('Error creating expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteExpense = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const expense = await prisma.expense.findUnique({ where: { id: String(id) } });
        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        await prisma.expense.delete({ where: { id: String(id) } });
        res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
        console.error('Error deleting expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
