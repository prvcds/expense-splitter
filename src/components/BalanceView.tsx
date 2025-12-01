import { Expense, SimplifiedDebt } from '../types';

interface BalanceViewProps {
  people: string[];
  expenses: Expense[];
}

function BalanceView({ people, expenses }: BalanceViewProps) {
  const calculateBalances = () => {
    const balances: { [person: string]: number } = {};
    
    people.forEach(person => {
      balances[person] = 0;
    });

    expenses.forEach(expense => {
      // Add to the person who paid
      balances[expense.paidBy] = (balances[expense.paidBy] || 0) + expense.amount;

      // Subtract from each person's share
      expense.splitBetween.forEach(person => {
        const share = expense.splitType === 'equal'
          ? expense.amount / expense.splitBetween.length
          : expense.customAmounts?.[person] || 0;
        balances[person] = (balances[person] || 0) - share;
      });
    });

    return balances;
  };

  const calculateTotalSpending = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  const simplifyDebts = (balances: { [person: string]: number }): SimplifiedDebt[] => {
    const creditors = Object.entries(balances)
      .filter(([, balance]) => balance > 0.01)
      .sort((a, b) => b[1] - a[1])
      .map(([person, balance]) => ({ person, balance }));

    const debtors = Object.entries(balances)
      .filter(([, balance]) => balance < -0.01)
      .sort((a, b) => a[1] - b[1])
      .map(([person, balance]) => ({ person, balance }));

    const settlements: SimplifiedDebt[] = [];
    let i = 0, j = 0;

    while (i < creditors.length && j < debtors.length) {
      const creditor = creditors[i];
      const debtor = debtors[j];
      const amount = Math.min(creditor.balance, -debtor.balance);

      settlements.push({
        from: debtor.person,
        to: creditor.person,
        amount: Math.round(amount * 100) / 100
      });

      creditor.balance -= amount;
      debtor.balance += amount;

      if (creditor.balance < 0.01) i++;
      if (debtor.balance > -0.01) j++;
    }

    return settlements;
  };

  const balances = calculateBalances();
  const totalSpending = calculateTotalSpending();
  const settlements = simplifyDebts(balances);

  return (
    <div className="bg-white rounded-xl p-6 mb-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
      <h2 className="text-gray-700 mb-4 text-2xl border-b-2 border-gray-200 pb-2">
        💰 Balances
      </h2>

      <div className="flex justify-between items-center p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-lg mb-6">
        <span>Total Group Spending:</span>
        <strong className="text-2xl">${totalSpending.toFixed(2)}</strong>
      </div>

      <div className="mb-6">
        <h3 className="text-gray-600 my-2 text-lg">Individual Balances</h3>
        {people.map((person) => {
          const balance = balances[person] || 0;
          const isOwed = balance > 0.01;
          const isOwing = balance < -0.01;
          
          return (
            <div
              key={person}
              className={`flex justify-between items-center px-3 py-3 mb-2 rounded-md transition-all hover:translate-x-1 ${
                isOwed ? 'bg-green-100 border border-green-300' :
                isOwing ? 'bg-red-100 border border-red-300' :
                'bg-gray-100 border border-gray-300'
              }`}
            >
              <span className="font-medium text-gray-800">{person}</span>
              <span className="flex items-center gap-2">
                <span className={`text-sm ${
                  isOwed ? 'text-green-900' :
                  isOwing ? 'text-red-900' :
                  'text-gray-600'
                }`}>
                  {isOwed ? 'is owed' : isOwing ? 'owes' : 'settled up'}
                </span>
                <strong className={`text-lg ${
                  isOwed ? 'text-green-900' :
                  isOwing ? 'text-red-900' :
                  'text-gray-600'
                }`}>
                  ${Math.abs(balance).toFixed(2)}
                </strong>
              </span>
            </div>
          );
        })}
      </div>

      {settlements.length === 0 ? (
        <div className="text-center py-8 bg-green-100 rounded-lg text-green-900 font-medium">
          <p>✅ All balances are settled!</p>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-gray-700 font-medium mb-3">💸 Suggested Settlements</h3>
          <p className="text-gray-600 text-sm mb-4">Minimum transactions to settle all debts:</p>
          <div className="space-y-2">
            {settlements.map((settlement, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-white rounded-md border border-gray-200">
                <span className="text-gray-800">
                  <span className="font-medium text-red-600">{settlement.from}</span>
                  {' → '}
                  <span className="font-medium text-green-600">{settlement.to}</span>
                </span>
                <strong className="text-gray-700">${settlement.amount.toFixed(2)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default BalanceView;
