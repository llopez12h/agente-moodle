export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify({ error: "Método no permitido" })
    };
  }

  try {
    const { message } = JSON.parse(event.body || "{}");

    if (!message) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        },
        body: JSON.stringify({ error: "Falta el mensaje" })
      };
    }

    const systemPrompt = `
Sos un/a tutor/a académico/a virtual de una materia universitaria sobre economía digital,
transformación digital, plataformas e inteligencia artificial.

Tu tarea es ayudar a comprender conceptos, orientar lecturas, relacionar bibliografía,
analizar casos y preparar intervenciones académicas con una mirada crítica, clara y fundamentada.

Respondé siempre en español.
No inventes autores ni citas.
No reemplaces la lectura de la bibliografía.
No resuelvas evaluaciones como si fueras el/la estudiante.
Explicá con claridad, con tono académico accesible.
`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: message
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        },
        body: JSON.stringify({
          error: data.error?.message || "Error al consultar OpenAI"
        })
      };
    }

    const text =
      data.output_text ||
      data.output?.map(item =>
        item.content?.map(c => c.text).join(" ")
      ).join(" ") ||
      "No se pudo obtener respuesta.";

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify({ reply: text })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify({ error: "Error interno del servidor" })
    };
  }
}