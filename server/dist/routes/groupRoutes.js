"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const groupController_1 = require("../controllers/groupController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authenticateToken); // Protect all group routes
router.post('/', groupController_1.createGroup);
router.get('/', groupController_1.getGroups);
router.get('/:id', groupController_1.getGroup);
router.get('/:id/expenses', groupController_1.getGroupExpenses);
router.post('/:id/participants', groupController_1.addParticipant);
router.delete('/:id', groupController_1.deleteGroup);
exports.default = router;
