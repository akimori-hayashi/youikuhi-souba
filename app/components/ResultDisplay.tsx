"use client";

import { useState } from "react";
import { CalculationResult, CalculationInput } from "@/lib/calculation";

interface Props {
  result: CalculationResult;
  input: CalculationInput;
  onShare: () => void;
  copySuccess: boolean;
}

export default function ResultDisplay({
  result,
  input,
  onShare,
  copySuccess,
}: Props) {
  const [simpleExplanation, setSimpleExplanation] = useState<string>("");
  const [detailedExplanation, setDetailedExplanation] = useState<string>("");
  const [loadingSimple, setLoadingSimple] = useState(false);
  const [loadingDetailed, setLoadingDetailed] = useState(false);
  const [errorSimple, setErrorSimple] = useState<string>("");
  const [errorDetailed, setErrorDetailed] = useState<string>("");

  const fetchSimpleExplanation = async () => {
    setLoadingSimple(true);
    setErrorSimple("");
    try {
      const res = await fetch("/api/explain-haiku", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, result }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setSimpleExplanation(data.explanation);
    } catch {
      setErrorSimple("解説の取得に失敗しました。もう一度お試しください。");
    } finally {
      setLoadingSimple(false);
    }
  };

  const fetchDetailedExplanation = async () => {
    setLoadingDetailed(true);
    setErrorDetailed("");
    try {
      const res = await fetch("/api/explain-sonnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, result }),
      });
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setDetailedExplanation(data.explanation);
    } catch {
      setErrorDetailed("詳細解説の取得に失敗しました。もう一度お試しください。");
    } finally {
      setLoadingDetailed(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 月額養育費 */}
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 text-center border border-blue-200">
        <p className="text-sm font-medium text-blue-600 mb-1">月額養育費の目安</p>
        <p className="text-4xl font-extrabold text-blue-800">
          {result.monthlyMin}〜{result.monthlyMax}
          <span className="text-2xl ml-1">万円</span>
        </p>
        <p className="text-xs text-blue-500 mt-2">
          ※ 裁判所の算定表に基づく概算です
        </p>
      </div>

      {/* 年間総額 */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <div className="flex justify-between items-center">
          <span className="text-gray-600 font-medium">年間の総額（目安）</span>
          <span className="text-xl font-bold text-gray-800">
            {result.annualMin}〜{result.annualMax}万円
          </span>
        </div>
      </div>

      {/* 計算条件サマリー */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
          <p className="text-gray-500 text-xs mb-1">支払う側の年収</p>
          <p className="font-bold text-gray-800">{input.payerIncome}万円</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
          <p className="text-gray-500 text-xs mb-1">受け取る側の年収</p>
          <p className="font-bold text-gray-800">{input.recipientIncome}万円</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
          <p className="text-gray-500 text-xs mb-1">子どもの人数</p>
          <p className="font-bold text-gray-800">{result.childrenCount}人</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
          <p className="text-gray-500 text-xs mb-1">年齢構成</p>
          <p className="font-bold text-gray-800">
            {result.youngChildren > 0 && `0〜14歳 ${result.youngChildren}人`}
            {result.youngChildren > 0 && result.olderChildren > 0 && "・"}
            {result.olderChildren > 0 && `15歳以上 ${result.olderChildren}人`}
          </p>
        </div>
      </div>

      {/* 通常解説 */}
      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700">解説</h3>
          {!simpleExplanation && (
            <button
              onClick={fetchSimpleExplanation}
              disabled={loadingSimple}
              className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingSimple ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  読み込み中...
                </>
              ) : (
                "📝 解説を見る"
              )}
            </button>
          )}
        </div>
        {simpleExplanation ? (
          <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
            {simpleExplanation}
          </p>
        ) : (
          !loadingSimple && (
            <p className="text-gray-400 text-sm">
              ボタンをクリックすると、この計算結果の解説が表示されます。
            </p>
          )
        )}
        {errorSimple && (
          <p className="text-red-500 text-sm mt-2">{errorSimple}</p>
        )}
      </div>

      {/* AI詳細解説 */}
      <div className="border border-purple-200 bg-purple-50 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-purple-800">AI詳細解説</h3>
          {!detailedExplanation && (
            <button
              onClick={fetchDetailedExplanation}
              disabled={loadingDetailed}
              className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingDetailed ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  読み込み中...
                </>
              ) : (
                "🤖 AI詳細解説"
              )}
            </button>
          )}
        </div>
        {detailedExplanation ? (
          <p className="text-purple-900 text-sm leading-relaxed whitespace-pre-wrap">
            {detailedExplanation}
          </p>
        ) : (
          !loadingDetailed && (
            <p className="text-purple-400 text-sm">
              法的背景・注意点・実務のポイントを含む詳しい解説が表示されます。
            </p>
          )
        )}
        {errorDetailed && (
          <p className="text-red-500 text-sm mt-2">{errorDetailed}</p>
        )}
      </div>

      {/* URL共有ボタン */}
      <button
        onClick={onShare}
        className="w-full flex items-center justify-center gap-2 border-2 border-gray-300 hover:border-blue-400 text-gray-700 hover:text-blue-700 font-medium py-3 rounded-xl transition"
      >
        🔗 計算結果を共有
      </button>

      {/* コピー成功トースト */}
      {copySuccess && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-5 py-2.5 rounded-full shadow-lg text-sm font-medium animate-fade-in z-50">
          コピーしました！
        </div>
      )}
    </div>
  );
}
