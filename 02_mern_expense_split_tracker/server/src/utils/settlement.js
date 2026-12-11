/**
 * Computes net balance per user and minimizes cash transfers
 * using a greedy two-pointer creditor/debtor matching algorithm.
 */
export function calculateSettlements(expenses, members) {
  const balances = new Map();
  members.forEach((m) => balances.set(String(m._id), 0));

  for (const exp of expenses) {
    const payerId = String(exp.paidBy._id || exp.paidBy);
    balances.set(payerId, (balances.get(payerId) || 0) + exp.totalAmount);
    for (const s of exp.splits) {
      const uid = String(s.user._id || s.user);
      balances.set(uid, (balances.get(uid) || 0) - s.amount);
    }
  }

  const debtors = [];
  const creditors = [];
  for (const [userId, net] of balances.entries()) {
    const rounded = Math.round(net * 100) / 100;
    if (rounded < -0.01) debtors.push({ userId, amount: -rounded });
    else if (rounded > 0.01) creditors.push({ userId, amount: rounded });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const settleAmt = Math.min(debtors[i].amount, creditors[j].amount);
    transfers.push({
      from: debtors[i].userId,
      to: creditors[j].userId,
      amount: Math.round(settleAmt * 100) / 100,
    });
    debtors[i].amount -= settleAmt;
    creditors[j].amount -= settleAmt;
    if (debtors[i].amount < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }

  return { balances: Object.fromEntries(balances), transfers };
}
