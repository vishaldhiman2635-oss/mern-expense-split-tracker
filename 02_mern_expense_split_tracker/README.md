# SplitLedger — MERN Group Expense & Settlement Tracker

An intermediate MERN application for tracking shared group expenses, computing net member balances, and generating minimum-transaction settlement plans using a greedy creditor-debtor matching algorithm.

## Features
- JWT authentication + group membership management
- Equal and custom-share expense splitting
- MongoDB aggregation for monthly category spending
- Greedy debt-simplification endpoint (`/api/groups/:id/settlements`)
