"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGroupBalances = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const balanceEngine_1 = require("../utils/balanceEngine");
const getGroupBalances = async (req, res) => {
    const { id } = req.params;
    const expenses = await prisma_1.default.expense.findMany({
        where: { groupId: String(id) },
        include: { splits: true },
    });
    const balances = {};
    expenses.forEach((expense) => {
        // Payer paid the full amount
        balances[expense.payerId] = (balances[expense.payerId] || 0) + Number(expense.amount);
        // Each participant owes their split
        if (expense.splits) {
            expense.splits.forEach((split) => {
                balances[split.participantId] = (balances[split.participantId] || 0) - Number(split.amount);
            });
        }
    });
    const settlements = (0, balanceEngine_1.calculateSettlements)(balances);
    res.json({ balances, settlements });
};
exports.getGroupBalances = getGroupBalances;
