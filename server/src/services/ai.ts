type Params = {
  contents: string;
  config: { systemInstruction: string; responseMimeType: string; responseJsonSchema: object };
};

// limits that strict mode may reject; Zod still validates the reply
const UNSUPPORTED = new Set(["$schema", "minimum", "maximum", "minItems", "maxItems"]);

// Groq, using its OpenAI-compatible chat completions API
export async function generate({ contents, config }: Params) {
  const schema = JSON.parse(
    JSON.stringify(config.responseJsonSchema, (key, value) => (UNSUPPORTED.has(key) ? undefined : value)),
  );
  const base = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";

  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        temperature: 0.2,
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: config.systemInstruction },
          { role: "user", content: contents },
        ],
        response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema } },
      }),
      signal: AbortSignal.timeout(120_000),
    });

    if (res.ok) {
      const data = (await res.json()) as { choices: { message: { content: string } }[] };
      return { text: data.choices[0]?.message.content };
    }
    if (attempt < 3 && [429, 500, 502, 503].includes(res.status)) {
      const wait = Number(res.headers.get("retry-after")) || attempt * 3;
      await new Promise((r) => setTimeout(r, Math.min(wait, 60) * 1000));
      continue;
    }
    throw new Error(`Groq request failed (${res.status}): ${await res.text()}`);
  }
}
