import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { calculateSettlements } from '../utils/balanceEngine';

export const getGroupBalances = async (req: Request, res: Response) => {
    const { id } = req.params;

    const expenses = await prisma.expense.findMany({
        where: { groupId: String(id) },
        include: { splits: true },
    });

    const balances: Record<string, number> = {};

    expenses.forEach((expense: any) => {
        // Payer paid the full amount
        balances[expense.payerId] = (balances[expense.payerId] || 0) + Number(expense.amount);

        // Each participant owes their split
        if (expense.splits) {
            expense.splits.forEach((split: any) => {
                balances[split.participantId] = (balances[split.participantId] || 0) - Number(split.amount);
            });
        }
    });

    const settlements = calculateSettlements(balances);

    res.json({ balances, settlements });
};
