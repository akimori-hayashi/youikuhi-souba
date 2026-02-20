import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { CalculationInput, CalculationResult } from "@/lib/calculation";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input: CalculationInput = body.input;
    const result: CalculationResult = body.result;

    if (!input || !result) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const youngChildren = result.youngChildren;
    const olderChildren = result.olderChildren;
    const ageDescription =
      youngChildren > 0 && olderChildren > 0
        ? `0〜14歳${youngChildren}人・15歳以上${olderChildren}人`
        : youngChildren > 0
        ? `0〜14歳${youngChildren}人`
        : `15歳以上${olderChildren}人`;

    const prompt = `日本の養育費の専門家として、以下の計算結果について400文字程度で詳しく解説してください。

【計算条件】
- 支払う側の年収: ${input.payerIncome}万円
- 受け取る側の年収: ${input.recipientIncome}万円
- 子どもの人数: ${result.childrenCount}人（${ageDescription}）

【計算結果】
- 月額養育費の目安: ${result.monthlyMin}〜${result.monthlyMax}万円
- 年間総額の目安: ${result.annualMin}〜${result.annualMax}万円

以下の観点を含めて解説してください：
1. 算定結果の妥当性と根拠
2. 裁判所の養育費算定表の法的背景
3. 実務上の注意点（交渉・取り決めのポイント）
4. 養育費が変更になりうるケース

分かりやすい言葉で、実際に役立つ情報を提供してください。`;

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 700,
      messages: [{ role: "user", content: prompt }],
    });

    const explanation =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ explanation });
  } catch (error) {
    console.error("Sonnet API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
