import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("expenses.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    balance REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    monthly_limit REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    amount REAL NOT NULL,
    category_id TEXT NOT NULL,
    date TEXT NOT NULL,
    account_id TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'expense', -- 'expense' or 'income'
    FOREIGN KEY(category_id) REFERENCES categories(id),
    FOREIGN KEY(account_id) REFERENCES accounts(id)
  );

  CREATE TABLE IF NOT EXISTS transfers (
    id TEXT PRIMARY KEY,
    from_account_id TEXT NOT NULL,
    to_account_id TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    FOREIGN KEY(from_account_id) REFERENCES accounts(id),
    FOREIGN KEY(to_account_id) REFERENCES accounts(id)
  );

  CREATE TABLE IF NOT EXISTS savings (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    goal REAL NOT NULL,
    current REAL DEFAULT 0
  );

  -- Seed initial data if empty
  INSERT OR IGNORE INTO accounts (id, name, balance) VALUES ('bank', 'Banque', 50000);
  INSERT OR IGNORE INTO accounts (id, name, balance) VALUES ('cash', 'Cash', 10000);

  INSERT OR IGNORE INTO categories (id, name, monthly_limit) VALUES ('transport', 'Transport', 2500);
  INSERT OR IGNORE INTO categories (id, name, monthly_limit) VALUES ('phone', 'Abonnement téléphonique', 2500);
  INSERT OR IGNORE INTO categories (id, name, monthly_limit) VALUES ('house', 'Maison', 10000);
  INSERT OR IGNORE INTO categories (id, name, monthly_limit) VALUES ('outings', 'Sorties', 5000);

  INSERT OR IGNORE INTO savings (id, name, goal, current) VALUES ('short_term', 'Épargne court terme', 200000, 0);
  INSERT OR IGNORE INTO savings (id, name, goal, current) VALUES ('long_term', 'Épargne long terme', 20000000, 0);
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/accounts", (req, res) => {
    const accounts = db.prepare("SELECT * FROM accounts").all();
    res.json(accounts);
  });

  app.post("/api/accounts", (req, res) => {
    const { name, balance } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO accounts (id, name, balance) VALUES (?, ?, ?)").run(id, name, balance || 0);
    res.json({ id, name, balance });
  });

  app.put("/api/accounts/:id", (req, res) => {
    const { id } = req.params;
    const { name, balance } = req.body;
    db.prepare("UPDATE accounts SET name = ?, balance = ? WHERE id = ?").run(name, balance, id);
    res.json({ success: true });
  });

  app.delete("/api/accounts/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM accounts WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  app.post("/api/categories", (req, res) => {
    const { name, monthly_limit } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO categories (id, name, monthly_limit) VALUES (?, ?, ?)").run(id, name, monthly_limit || 0);
    res.json({ id, name, monthly_limit });
  });

  app.put("/api/categories/:id", (req, res) => {
    const { id } = req.params;
    const { name, monthly_limit } = req.body;
    db.prepare("UPDATE categories SET name = ?, monthly_limit = ? WHERE id = ?").run(name, monthly_limit, id);
    res.json({ success: true });
  });

  app.delete("/api/categories/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.get("/api/transactions", (req, res) => {
    const { month } = req.query; // Format YYYY-MM
    let query = "SELECT t.*, c.name as category_name FROM transactions t JOIN categories c ON t.category_id = c.id";
    let params = [];
    if (month) {
      query += " WHERE strftime('%Y-%m', t.date) = ?";
      params.push(month);
    }
    query += " ORDER BY t.date DESC";
    const transactions = db.prepare(query).all(...params);
    res.json(transactions);
  });

  app.post("/api/transactions", (req, res) => {
    const { amount, category_id, date, account_id, description, type } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    const transactionType = type || 'expense';
    
    const transaction = db.transaction(() => {
      db.prepare("INSERT INTO transactions (id, amount, category_id, date, account_id, description, type) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(id, amount, category_id, date, account_id, description, transactionType);
      
      if (transactionType === 'expense') {
        db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(amount, account_id);
      } else {
        db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(amount, account_id);
      }
    });
    
    transaction();
    res.json({ id, amount, category_id, date, account_id, description, type: transactionType });
  });

  app.delete("/api/transactions/:id", (req, res) => {
    const { id } = req.params;
    const tx = db.prepare("SELECT * FROM transactions WHERE id = ?").get(id) as any;
    if (tx) {
      const transaction = db.transaction(() => {
        if (tx.type === 'expense') {
          db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(tx.amount, tx.account_id);
        } else {
          db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(tx.amount, tx.account_id);
        }
        db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
      });
      transaction();
    }
    res.json({ success: true });
  });

  app.get("/api/transfers", (req, res) => {
    const transfers = db.prepare("SELECT * FROM transfers ORDER BY date DESC").all();
    res.json(transfers);
  });

  app.post("/api/transfers", (req, res) => {
    const { from_account_id, to_account_id, amount, date } = req.body;
    const id = Math.random().toString(36).substr(2, 9);

    const transaction = db.transaction(() => {
      db.prepare("INSERT INTO transfers (id, from_account_id, to_account_id, amount, date) VALUES (?, ?, ?, ?, ?)")
        .run(id, from_account_id, to_account_id, amount, date);
      db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(amount, from_account_id);
      db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(amount, to_account_id);
    });

    transaction();
    res.json({ id, from_account_id, to_account_id, amount, date });
  });

  app.get("/api/savings", (req, res) => {
    const savings = db.prepare("SELECT * FROM savings").all();
    res.json(savings);
  });

  app.post("/api/savings", (req, res) => {
    const { name, goal, current } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare("INSERT INTO savings (id, name, goal, current) VALUES (?, ?, ?, ?)").run(id, name, goal, current || 0);
    res.json({ id, name, goal, current });
  });

  app.put("/api/savings/:id", (req, res) => {
    const { id } = req.params;
    const { name, goal, current } = req.body;
    db.prepare("UPDATE savings SET name = ?, goal = ?, current = ? WHERE id = ?").run(name, goal, current, id);
    res.json({ success: true });
  });

  app.delete("/api/savings/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM savings WHERE id = ?").run(id);
    res.json({ success: true });
  });

  app.post("/api/savings/:id/contribution", (req, res) => {
    const { id } = req.params;
    const { amount, account_id } = req.body;
    
    const transaction = db.transaction(() => {
      db.prepare("UPDATE savings SET current = current + ? WHERE id = ?").run(amount, id);
      db.prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(amount, account_id);
    });
    
    transaction();
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
