import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);

const PORT = process.env.PORT || 5001;
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/splitledger_db")
  .then(() => app.listen(PORT, () => console.log(`SplitLedger API on ${PORT}`)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
