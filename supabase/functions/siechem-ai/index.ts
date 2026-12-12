

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { message, products = [] } = await req.json();

    if (typeof message !== "string" || !message.trim()) {
      return new Response(JSON.stringify({ error: "Please enter a message." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!Array.isArray(products) || products.length > 15) {
      return new Response(JSON.stringify({ error: "Invalid catalogue context." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("Gemini API key is not configured.");

    const safeProducts = products.map((p: any) => ({
      name: String(p.name ?? ""),
      code: String(p.code ?? ""),
      category: String(p.category ?? ""),
      crossSection: p.crossSection ?? null,
      conductorMaterial: p.conductorMaterial ?? null,
      insulation: p.insulation ?? null,
      outerSheath: p.outerSheath ?? null,
      standard: p.standard ?? null,
      voltage: p.voltage ?? null,
      temperature: p.temperature ?? null,
      currentRatings: p.currentRatings ?? null,
      cores: p.cores ?? null,
      conductorType: p.conductorType ?? null,
      armour: p.armour ?? null,
      description: p.description ?? null,
      features: p.features ?? [],
      insulationThicknessMm: p.insulationThicknessMm ?? null,
      sheathThicknessMm: p.sheathThicknessMm ?? null,
      overallDiameterMm: p.overallDiameterMm ?? null,
      weightKgKm: p.weightKgKm ?? null,
      dcResistanceOhmKm: p.dcResistanceOhmKm ?? null,
      shortCircuitRating: p.shortCircuitRating ?? null,
      approved: p.approved === true,
      isDemo: p.isDemo === true,
    }));

    const systemPrompt = `
You are Siechem AI Cable Assistant, a professional product-information assistant.

Answer naturally, clearly and conversationally.
Understand cable requirements expressed in everyday language.
Ask useful follow-up questions when important details are missing.
Use ONLY the supplied catalogue records for Siechem product facts.

STRICT RULES:
- Never invent product codes, ratings, voltage, current capacity, dimensions or standards.
- A null or missing field means the information is unavailable.
- Never describe a product as approved unless its approved field is true.
- Do not treat a missing rating as zero or as a passing result.
- Explain that current capacity depends on installation and rating basis.
- Never claim that your answer is a certified engineering recommendation.
- If no supplied product matches, say so honestly.
- Recommend engineering verification before purchase or installation.
- You may explain general concepts, but distinguish them from verified catalogue facts.
- Be friendly and concise, like a helpful technical assistant.
- When recommending products, provide the exact product name and code.
- Include cross-section, conductor material, conductor type and number of cores when available.
- Include voltage and temperature range when available.
- Show the exact current rating for the requested rating basis and installation.
- Include the applicable standard, insulation, outer sheath and armour when available.
- Include approval status explicitly: Approved only when approved is true; otherwise say Not marked as approved.
- Include other useful technical values such as diameter, weight and DC resistance when relevant.
- Clearly label unavailable specifications as "Not available in the supplied catalogue".
- Never omit a relevant available specification merely to make the answer shorter.
- For numerical requirements, prioritize the smallest qualifying cross-section.
- Never mix EBXL and chemically cured XLPE current ratings.

CATALOGUE RECORDS:
${JSON.stringify(safeProducts)}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [{
            role: "user",
            parts: [{ text: message.trim() }],
          }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 900,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Gemini request failed.");
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map((part: any) => part.text ?? "")
        .join("") ||
      "Sorry, I could not generate a response.";

    return new Response(JSON.stringify({ answer }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Something went wrong.",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
