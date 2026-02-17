import { PrismaClient } from '@prisma/client';

type Transaction = {
    from: string;
    to: string;
    amount: number;
};

export const calculateSettlements = (balances: Record<string, number>): Transaction[] => {
    const debtors: { id: string; amount: number }[] = [];
    const creditors: { id: string; amount: number }[] = [];

    for (const [id, amount] of Object.entries(balances)) {
        if (amount < -0.01) debtors.push({ id, amount });
        else if (amount > 0.01) creditors.push({ id, amount });
    }

    debtors.sort((a, b) => a.amount - b.amount); // Ascending (most negative first)
    creditors.sort((a, b) => b.amount - a.amount); // Descending (most positive first)

    const settlements: Transaction[] = [];
    let i = 0; // debtor index
    let j = 0; // creditor index

    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];

        const amount = Math.min(Math.abs(debtor.amount), creditor.amount);

        // Round to 2 decimals to avoid floating point issues
        const roundedAmount = Math.round(amount * 100) / 100;

        if (roundedAmount > 0) {
            settlements.push({
                from: debtor.id,
                to: creditor.id,
                amount: roundedAmount,
            });
        }

        debtor.amount += roundedAmount;
        creditor.amount -= roundedAmount;

        if (Math.abs(debtor.amount) < 0.01) i++;
        if (creditor.amount < 0.01) j++;
    }

    return settlements;
};
