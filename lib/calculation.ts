export interface ChildInfo {
  age: "0-14" | "15+";
}

export interface CalculationInput {
  payerIncome: number; // 万円
  recipientIncome: number; // 万円
  children: ChildInfo[];
}

export interface CalculationResult {
  monthlyMin: number; // 万円
  monthlyMax: number; // 万円
  annualMin: number; // 万円
  annualMax: number; // 万円
  childrenCount: number;
  youngChildren: number; // 0-14歳
  olderChildren: number; // 15歳以上
}

// 日本の養育費算定表に基づく簡易計算
// 義務者（支払う側）の基礎収入割合: 給与収入の場合 約38-54%
// 権利者（受け取る側）の基礎収入割合: 同様
// 生活費指数: 子ども0-14歳=62、15歳以上=85、大人=100

function getBaseIncome(income: number): number {
  // 収入に応じた基礎収入（概算）
  if (income <= 100) return income * 0.48;
  if (income <= 200) return income * 0.44;
  if (income <= 400) return income * 0.40;
  if (income <= 600) return income * 0.38;
  if (income <= 800) return income * 0.36;
  return income * 0.34;
}

function getLifeExpenseIndex(children: ChildInfo[]): number {
  return children.reduce((sum, child) => {
    return sum + (child.age === "0-14" ? 62 : 85);
  }, 100); // 100 = 義務者本人分
}

export function calculateChildSupport(input: CalculationInput): CalculationResult {
  const { payerIncome, recipientIncome, children } = input;

  const payerBase = getBaseIncome(payerIncome);
  const recipientBase = getBaseIncome(recipientIncome);
  const totalBase = payerBase + recipientBase;

  const youngChildren = children.filter((c) => c.age === "0-14").length;
  const olderChildren = children.filter((c) => c.age === "15+").length;

  // 子どもの生活費指数合計
  const childLifeIndex = children.reduce((sum, child) => {
    return sum + (child.age === "0-14" ? 62 : 85);
  }, 0);

  // 生活費指数合計（義務者本人 + 子ども）
  const totalLifeIndex = getLifeExpenseIndex(children);

  // 子どもの生活費（義務者負担分）
  // = 義務者基礎収入 × (子どもの生活費 / 生活費指数合計) × (義務者基礎収入 / 総基礎収入)
  if (totalBase === 0) {
    return {
      monthlyMin: 0,
      monthlyMax: 0,
      annualMin: 0,
      annualMax: 0,
      childrenCount: children.length,
      youngChildren,
      olderChildren,
    };
  }

  // 子どもの生活費総額（月額換算）
  const childLivingCost = (payerBase / 12) * (childLifeIndex / totalLifeIndex);

  // 義務者の分担割合
  const payerRatio = payerBase / totalBase;

  // 月額養育費（基本値）
  const baseMonthly = childLivingCost * payerRatio;

  // 算定表の幅を模倣（±1万円程度のレンジ）
  const rangeBuffer = Math.max(1, Math.round(baseMonthly * 0.15));
  const monthlyMin = Math.max(0, Math.round(baseMonthly - rangeBuffer));
  const monthlyMax = Math.round(baseMonthly + rangeBuffer);

  // 算定表の刻み（2万円単位）に丸める
  const roundedMin = Math.floor(monthlyMin / 2) * 2;
  const roundedMax = Math.ceil(monthlyMax / 2) * 2;

  return {
    monthlyMin: roundedMin,
    monthlyMax: roundedMax,
    annualMin: roundedMin * 12,
    annualMax: roundedMax * 12,
    childrenCount: children.length,
    youngChildren,
    olderChildren,
  };
}
