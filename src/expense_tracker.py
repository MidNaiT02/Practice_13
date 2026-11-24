import json
import os

DATA_FILE = "expenses.json"

def load_expenses():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r") as f:
        return json.load(f)

def save_expenses(expenses):
    with open(DATA_FILE, "w") as f:
        json.dump(expenses, f)

def add_expense(amount, category):
    if amount <= 0:
        raise ValueError("Amount must be positive")
    expenses = load_expenses()
    expenses.append({"amount": amount, "category": category})
    save_expenses(expenses)

def get_total(category=None):
    expenses = load_expenses()
    if category:
        return sum(e["amount"] for e in expenses if e["category"] == category)
    return sum(e["amount"] for e in expenses)