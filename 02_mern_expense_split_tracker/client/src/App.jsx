import React, { useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5001/api" });
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("sl_token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("sl_token"));
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [selected, setSelected] = useState(null);
  const [expenseForm, setExpenseForm] = useState({ title: "", category: "Food", totalAmount: "" });

  useEffect(() => {
    if (token) api.get("/groups").then((r) => setGroups(r.data));
  }, [token]);

  const login = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/auth/login", auth);
    localStorage.setItem("sl_token", data.token);
    setToken(data.token);
  };

  const createGroup = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/groups", { name: groupName });
    setGroups([...groups, data]);
    setGroupName("");
  };

  const openGroup = async (id) => {
    const { data } = await api.get(`/groups/${id}/settlements`);
    setSelected(data);
  };

  const addExpense = async (e) => {
    e.preventDefault();
    await api.post(`/groups/${selected.group._id}/expenses`, {
      ...expenseForm,
      totalAmount: Number(expenseForm.totalAmount),
    });
    setExpenseForm({ title: "", category: "Food", totalAmount: "" });
    openGroup(selected.group._id);
  };

  if (!token) {
    return (
      <form className="card" onSubmit={login}>
        <h2>SplitLedger Login</h2>
        <input placeholder="Email" onChange={(e) => setAuth({ ...auth, email: e.target.value })} />
        <input type="password" placeholder="Password" onChange={(e) => setAuth({ ...auth, password: e.target.value })} />
        <button type="submit">Login</button>
      </form>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>SplitLedger</h1>
        <button onClick={() => { localStorage.removeItem("sl_token"); setToken(null); }}>Logout</button>
      </header>
      <div className="grid">
        <section className="card">
          <h3>Groups</h3>
          <form onSubmit={createGroup} className="row">
            <input placeholder="Group name" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            <button type="submit">Create</button>
          </form>
          <ul>
            {groups.map((g) => (
              <li key={g._id} onClick={() => openGroup(g._id)}>{g.name}</li>
            ))}
          </ul>
        </section>

        {selected && (
          <section className="card">
            <h3>{selected.group.name} — Expenses & Settlements</h3>
            <form onSubmit={addExpense} className="row">
              <input placeholder="Expense title" value={expenseForm.title} onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })} />
              <input type="number" step="0.01" placeholder="Amount" value={expenseForm.totalAmount} onChange={(e) => setExpenseForm({ ...expenseForm, totalAmount: e.target.value })} />
              <button type="submit">Add Expense</button>
            </form>
            <h4>Suggested Settlements</h4>
            <ul>
              {selected.transfers.map((t, idx) => (
                <li key={idx}>{t.from} pays {t.to}: ${t.amount.toFixed(2)}</li>
              ))}
            </ul>
            <h4>Recent Expenses</h4>
            <ul>
              {selected.expenses.map((ex) => (
                <li key={ex._id}>{ex.title} ({ex.category}) — ${ex.totalAmount.toFixed(2)}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
