import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request) {
  try {
    const { userMessage } = await request.json();

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",   // ✅ working model
      stream: true,                  // ✅ enable streaming
      messages: [
        {
          role: "system",
          content: `
You are an AI checkout assistant.

- Keep responses short (1-2 lines)
- Be helpful and persuasive
- Help user complete purchase
`,
        },
        {
          role: "user",
          content: userMessage,
        },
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
        "X-Accel-Buffering": "no",      // ← add this
        "Cache-Control": "no-cache",    // ← and this
      }
    })

  } catch (error) {
    console.error("Streaming Error:", error);
    return new Response("Error", { status: 500 });
  }
}