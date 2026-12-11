import express from "express";
import jwt from "jsonwebtoken";
import Group from "../models/Group.js";
import Expense from "../models/Expense.js";
import { calculateSettlements } from "../utils/settlement.js";

const router = express.Router();

router.use((req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET || "dev_secret").id;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

router.get("/", async (req, res) => {
  const groups = await Group.find({ members: req.userId }).populate("members", "name email");
  res.json(groups);
});

router.post("/", async (req, res) => {
  const { name, currency, memberIds = [] } = req.body;
  const uniqueMembers = Array.from(new Set([req.userId, ...memberIds]));
  const group = await Group.create({ name, currency, members: uniqueMembers, createdBy: req.userId });
  res.status(201).json(group);
});

router.post("/:id/expenses", async (req, res) => {
  const group = await Group.findById(req.params.id);
  if (!group) return res.status(404).json({ message: "Group not found" });

  const { title, category, totalAmount, paidBy, splits } = req.body;
  const computedSplits =
    Array.isArray(splits) && splits.length
      ? splits
      : group.members.map((m) => ({
          user: m,
          amount: Math.round((totalAmount / group.members.length) * 100) / 100,
        }));

  const expense = await Expense.create({
    group: group._id,
    title,
    category: category || "General",
    totalAmount,
    paidBy: paidBy || req.userId,
    splits: computedSplits,
  });
  res.status(201).json(expense);
});

router.get("/:id/settlements", async (req, res) => {
  const group = await Group.findById(req.params.id).populate("members", "name email");
  if (!group) return res.status(404).json({ message: "Group not found" });
  const expenses = await Expense.find({ group: group._id }).sort({ createdAt: -1 });
  const summary = calculateSettlements(expenses, group.members);
  res.json({ group, expenses, ...summary });
});

export default router;
