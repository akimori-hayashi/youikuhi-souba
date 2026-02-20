"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CalculatorForm from "./components/CalculatorForm";
import ResultDisplay from "./components/ResultDisplay";
import {
  calculateChildSupport,
  CalculationInput,
  CalculationResult,
  ChildInfo,
} from "@/lib/calculation";

function HomeContent() {
  const searchParams = useSearchParams();

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [currentInput, setCurrentInput] = useState<CalculationInput | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [initialValues, setInitialValues] = useState<Partial<CalculationInput>>();

  // URLパラメータから初期値を復元
  useEffect(() => {
    const payerIncome = searchParams.get("payer");
    const recipientIncome = searchParams.get("recipient");
    const childrenParam = searchParams.get("children");

    if (payerIncome && recipientIncome && childrenParam) {
      try {
        const payer = parseFloat(payerIncome);
        const recipient = parseFloat(recipientIncome);
        const childrenData: ChildInfo[] = childrenParam
          .split(",")
          .map((age) => ({ age: age as "0-14" | "15+" }));

        if (!isNaN(payer) && !isNaN(recipient) && childrenData.length > 0) {
          const input: CalculationInput = {
            payerIncome: payer,
            recipientIncome: recipient,
            children: childrenData,
          };
          setInitialValues(input);
          setCurrentInput(input);
          setResult(calculateChildSupport(input));
        }
      } catch {
        // URLパラメータが不正な場合は無視
      }
    }
  }, [searchParams]);

  const handleCalculate = (input: CalculationInput) => {
    const calcResult = calculateChildSupport(input);
    setCurrentInput(input);
    setResult(calcResult);
  };

  const handleShare = () => {
    if (!currentInput) return;

    const params = new URLSearchParams({
      payer: currentInput.payerIncome.toString(),
      recipient: currentInput.recipientIncome.toString(),
      children: currentInput.children.map((c) => c.age).join(","),
    });

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

    navigator.clipboard.writeText(url).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl">
              ⚖️
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-gray-900">
                養育費相場計算ツール
              </h1>
              <p className="text-xs text-gray-500">
                裁判所の算定表に基づく月額養育費の目安を算出
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* 入力フォーム */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-5">
            条件を入力してください
          </h2>
          <CalculatorForm
            onCalculate={handleCalculate}
            initialValues={initialValues}
          />
        </section>

        {/* 計算結果 */}
        {result && currentInput && (
          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-5">
              計算結果
            </h2>
            <ResultDisplay
              result={result}
              input={currentInput}
              onShare={handleShare}
              copySuccess={copySuccess}
            />
          </section>
        )}

        {/* 注意書き */}
        <div className="text-xs text-gray-400 text-center pb-4 space-y-1">
          <p>
            ※ この計算結果はあくまで目安です。実際の養育費は個別の事情により異なります。
          </p>
          <p>
            ※ 詳細については弁護士や家庭裁判所にご相談ください。
          </p>
        </div>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-gray-50 flex items-center justify-center">
          <div className="text-gray-500">読み込み中...</div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
