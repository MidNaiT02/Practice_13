import unittest
from expense_tracker import add_expense, get_total

class TestExpenseTracker(unittest.TestCase):
    def test_add_positive_amount(self):
        add_expense(10, "Food")
        self.assertEqual(get_total("Food"), 10)

    def test_add_negative_amount(self):
        with self.assertRaises(ValueError):
            add_expense(-5, "Food")