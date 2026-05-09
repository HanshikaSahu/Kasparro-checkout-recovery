import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// 🧠 Dynamic system prompt based on friction
function getSystemPrompt(frictionType) {
  const base = `
You are an AI checkout assistant.

Rules:
- Keep responses short (1-2 lines)
- Ask only ONE question
- Be helpful and persuasive
- Help user complete purchase
`;

  const contexts = {
    idle: base + " The user is idle. Gently ask if they need help.",
    exit_intent: base + " The user is about to leave. Respond urgently but politely.",
    rage_scroll: base + " The user seems confused. Help them find what they need.",
    field_hesitation: base + " The user is stuck filling a field. Guide them clearly.",
    user_message: base + " The user asked something. Answer helpfully.",
  };

  return contexts[frictionType] || base;
}

export async function POST(request) {
  try {
    const body = await request.json();

    const { messages = [], frictionType = "user_message" } = body;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      stream: true,
      messages: [
        {
          role: "system",
          content: getSystemPrompt(frictionType),
        },
        ...messages, // 🧠 conversation history
      ],
    });

    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of completion) {
          const text = chunk.choices[0]?.delta?.content || "";
          if (text) {
            controller.enqueue(new TextEncoder().encode(text));
          }
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain",
        "X-Accel-Buffering": "no",
        "Cache-Control": "no-cache",
      },
    });

  } catch (error) {
    console.error("Streaming Error:", error);
    return new Response("Error", { status: 500 });
  }
}