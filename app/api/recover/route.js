import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

function getSystemPrompt(frictionType, cartContext) {
  return `
You are a checkout recovery assistant.

CART:
${cartContext}

You MUST respond ONLY in JSON:

{
  "message": "short response (max 2 sentences)",
  "action": null
}

If applying coupon:
{
  "message": "text",
  "action": { "type": "apply_coupon", "code": "SAVE10" }
}

Rules:
- Only use coupons from cart
- Do NOT invent anything
- Keep it short
- Be helpful

Friction: ${frictionType}
`;
}

export async function POST(request) {
  try {
    const { messages, frictionType, cartContext } = await request.json();

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      stream: false, // ✅ important
      messages: [
        { role: "system", content: getSystemPrompt(frictionType, cartContext) },
        ...messages
      ]
    });

    const raw = completion.choices[0].message.content;

    let parsed;

    try {
      const clean = raw.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(clean);
    } catch {
      parsed = { message: raw, action: null };
    }

    return Response.json(parsed);

  } catch (error) {
    console.error(error);
    return Response.json(
      { message: "Something went wrong", action: null },
      { status: 500 }
    );
  }
}