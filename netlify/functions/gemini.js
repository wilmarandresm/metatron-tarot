const ALLOWED_MODELS = new Set([
  "gemini-3-flash-preview",
  "gemini-2.5-flash",
  "gemini-3.1-flash-lite-image",
  "gemini-2.5-flash-preview-tts"
]);

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Método no permitido" })
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Falta configurar GEMINI_API_KEY en Netlify" })
    };
  }

  try {
    const { model, payload } = JSON.parse(event.body || "{}");

    if (!model || !ALLOWED_MODELS.has(model) || !payload) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Modelo o payload inválido" })
      };
    }

    const googleUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;

    const response = await fetch(googleUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.text();
    return {
      statusCode: response.status,
      headers,
      body: data
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Error conectando con Gemini", detail: err.message })
    };
  }
};
