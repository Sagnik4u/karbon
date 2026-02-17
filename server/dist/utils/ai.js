"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseExpense = void 0;
const parseExpense = async (text) => {
    if (!process.env.OPENAI_API_KEY) {
        console.warn('OpenAI API key not found');
        return null;
    }
    // TODO: Implement OpenAI call
    return {
        description: 'Sample Expense',
        amount: 0,
        date: new Date(),
    };
};
exports.parseExpense = parseExpense;
