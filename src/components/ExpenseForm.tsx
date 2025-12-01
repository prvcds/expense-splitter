import { useState } from 'react';
import { Expense } from '../types';

interface ExpenseFormProps {
  people: string[];
  onAddExpense: (expense: Expense) => void;
}

function ExpenseForm({ people, onAddExpense }: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
  const [customAmounts, setCustomAmounts] = useState<{ [person: string]: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim() || !amount || !paidBy || selectedPeople.length === 0) {
      alert('Please fill in all fields and select at least one person');
      return;
    }

    const totalAmount = parseFloat(amount);
    if (totalAmount <= 0) {
      alert('Amount must be greater than 0');
      return;
    }

    // Build the expense based on split type
    let splitBetween: string[] = [];
    let customAmountsObj: { [person: string]: number } | undefined;

    if (splitType === 'equal') {
      splitBetween = selectedPeople;
    } else {
      // Custom split
      const amounts: { [person: string]: number } = {};
      let total = 0;

      for (const person of selectedPeople) {
        const personAmount = parseFloat(customAmounts[person] || '0');
        if (personAmount <= 0) {
          alert(`Please enter a valid amount for ${person}`);
          return;
        }
        amounts[person] = personAmount;
        total += personAmount;
      }

      if (Math.abs(total - totalAmount) > 0.01) {
        alert(`Custom amounts ($${total.toFixed(2)}) must equal the total amount ($${totalAmount.toFixed(2)})`);
        return;
      }

      splitBetween = selectedPeople;
      customAmountsObj = amounts;
    }

    const expense: Expense = {
      id: Date.now(),
      description: description.trim(),
      amount: totalAmount,
      paidBy,
      splitBetween,
      date,
      splitType,
      customAmounts: customAmountsObj,
    };

    onAddExpense(expense);

    // Reset form
    setDescription('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setPaidBy('');
    setSelectedPeople([]);
    setCustomAmounts({});
    setSplitType('equal');
  };

  const togglePerson = (person: string) => {
    if (selectedPeople.includes(person)) {
      setSelectedPeople(selectedPeople.filter(p => p !== person));
      const newCustomAmounts = { ...customAmounts };
      delete newCustomAmounts[person];
      setCustomAmounts(newCustomAmounts);
    } else {
      setSelectedPeople([...selectedPeople, person]);
    }
  };

  const updateCustomAmount = (person: string, value: string) => {
    setCustomAmounts({
      ...customAmounts,
      [person]: value,
    });
  };

  return (
    <div className="bg-white rounded-xl p-6 mb-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
      <h2 className="text-gray-700 mb-4 text-2xl border-b-2 border-gray-200 pb-2">
        💸 Add Expense
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label
            htmlFor="description"
            className="block mb-1 text-gray-700 font-medium text-sm"
          >
            Description
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was the expense for?"
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex gap-4">
          <div className="flex-1 mb-4">
            <label
              htmlFor="amount"
              className="block mb-1 text-gray-700 font-medium text-sm"
            >
              Amount ($)
            </label>
            <input
              id="amount"
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex-1 mb-4">
            <label
              htmlFor="date"
              className="block mb-1 text-gray-700 font-medium text-sm"
            >
              Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mb-4">
          <label
            htmlFor="paidBy"
            className="block mb-1 text-gray-700 font-medium text-sm"
          >
            Paid By
          </label>
          <select
            id="paidBy"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="w-full px-3 py-2 border-2 border-gray-200 rounded-md text-base transition-colors focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="">Select person...</option>
            {people.map((person) => (
              <option key={person} value={person}>
                {person}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-1 text-gray-700 font-medium text-sm">
            Split Type
          </label>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded transition-colors hover:bg-gray-50">
              <input
                type="radio"
                value="equal"
                name="splitType"
                checked={splitType === 'equal'}
                onChange={(e) => setSplitType(e.target.value as 'equal')}
                className="cursor-pointer"
              />
              <span>Equal Split</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded transition-colors hover:bg-gray-50">
              <input
                type="radio"
                value="custom"
                name="splitType"
                checked={splitType === 'custom'}
                onChange={(e) => setSplitType(e.target.value as 'custom')}
                className="cursor-pointer"
              />
              <span>Custom Amounts</span>
            </label>
          </div>
        </div>

        <div className="mb-4">
          <label className="block mb-1 text-gray-700 font-medium text-sm">
            Split Between
          </label>
          <div className="flex flex-col gap-2">
            {people.map((person) => (
              <div
                key={person}
                className="flex items-center justify-between p-2 bg-gray-50 rounded mb-1"
              >
                <label className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded transition-colors hover:bg-gray-50">
                  <input 
                    type="checkbox" 
                    checked={selectedPeople.includes(person)}
                    onChange={() => togglePerson(person)}
                    className="cursor-pointer" 
                  />
                  <span>{person}</span>
                </label>
                {splitType === 'custom' && selectedPeople.includes(person) && (
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={customAmounts[person] || ''}
                    onChange={(e) => updateCustomAmount(person, e.target.value)}
                    className="w-24 px-2 py-1 border-2 border-gray-200 rounded-md text-sm transition-colors focus:outline-none focus:border-indigo-500"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full px-4 py-2 bg-indigo-500 text-white rounded-md text-sm font-medium cursor-pointer transition-all hover:bg-indigo-600 hover:-translate-y-px flex items-center justify-center gap-1"
        >
          Add Expense
        </button>
      </form>
    </div>
  );
}

export default ExpenseForm;
