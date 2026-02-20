"use client";

import { useState } from "react";
import { ChildInfo, CalculationInput } from "@/lib/calculation";

interface Props {
  onCalculate: (input: CalculationInput) => void;
  initialValues?: Partial<CalculationInput>;
}

export default function CalculatorForm({ onCalculate, initialValues }: Props) {
  const [payerIncome, setPayerIncome] = useState<string>(
    initialValues?.payerIncome?.toString() ?? ""
  );
  const [recipientIncome, setRecipientIncome] = useState<string>(
    initialValues?.recipientIncome?.toString() ?? ""
  );
  const [childCount, setChildCount] = useState<number>(
    initialValues?.children?.length ?? 1
  );
  const [children, setChildren] = useState<ChildInfo[]>(
    initialValues?.children ?? [{ age: "0-14" }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChildCountChange = (count: number) => {
    setChildCount(count);
    setChildren((prev) => {
      if (count > prev.length) {
        return [...prev, ...Array(count - prev.length).fill({ age: "0-14" })];
      }
      return prev.slice(0, count);
    });
  };

  const handleChildAgeChange = (index: number, age: "0-14" | "15+") => {
    setChildren((prev) => {
      const next = [...prev];
      next[index] = { age };
      return next;
    });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const payer = parseFloat(payerIncome);
    const recipient = parseFloat(recipientIncome);

    if (!payerIncome || isNaN(payer) || payer < 0) {
      newErrors.payerIncome = "正しい年収を入力してください";
    }
    if (!recipientIncome || isNaN(recipient) || recipient < 0) {
      newErrors.recipientIncome = "正しい年収を入力してください";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onCalculate({
      payerIncome: parseFloat(payerIncome),
      recipientIncome: parseFloat(recipientIncome),
      children,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 支払う側の年収 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          支払う側の年収
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="1"
            value={payerIncome}
            onChange={(e) => setPayerIncome(e.target.value)}
            placeholder="例: 500"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <span className="text-gray-600 font-medium whitespace-nowrap">万円</span>
        </div>
        {errors.payerIncome && (
          <p className="mt-1 text-sm text-red-500">{errors.payerIncome}</p>
        )}
      </div>

      {/* 受け取る側の年収 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">
          受け取る側の年収
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="1"
            value={recipientIncome}
            onChange={(e) => setRecipientIncome(e.target.value)}
            placeholder="例: 200"
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <span className="text-gray-600 font-medium whitespace-nowrap">万円</span>
        </div>
        {errors.recipientIncome && (
          <p className="mt-1 text-sm text-red-500">{errors.recipientIncome}</p>
        )}
      </div>

      {/* 子どもの人数 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          子どもの人数
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleChildCountChange(n)}
              className={`flex-1 py-2.5 rounded-lg font-medium transition ${
                childCount === n
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {n}人
            </button>
          ))}
        </div>
      </div>

      {/* 子どもの年齢 */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          子どもの年齢
        </label>
        <div className="space-y-3">
          {children.map((child, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-gray-600 text-sm w-16 shrink-0">
                第{i + 1}子
              </span>
              <div className="flex gap-2 flex-1">
                <button
                  type="button"
                  onClick={() => handleChildAgeChange(i, "0-14")}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                    child.age === "0-14"
                      ? "bg-green-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  0〜14歳
                </button>
                <button
                  type="button"
                  onClick={() => handleChildAgeChange(i, "15+")}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                    child.age === "15+"
                      ? "bg-green-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  15歳以上
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition shadow-md hover:shadow-lg"
      >
        計算する
      </button>
    </form>
  );
}
