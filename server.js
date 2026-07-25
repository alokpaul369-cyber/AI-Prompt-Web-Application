const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3002;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const HTML_FILE = path.join(__dirname, "random.html");

function readHtmlTemplate() {
  return fs.readFileSync(HTML_FILE, "utf8");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderPage(resultText = "", errorMessage = "") {
  let html = readHtmlTemplate();

  let content = "";
  if (errorMessage) {
    content = `<p class="error">${escapeHtml(errorMessage)}</p>`;
  } else if (resultText) {
    content = escapeHtml(resultText);
  } else {
    content = "Your generated response will appear here.";
  }

  return html.replace("__RESULT__", content);
}

function parsePromptFromBody(body) {
  const params = new URLSearchParams(body);
  return (params.get("prompt") || "").trim();
}

function collectRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();

      if (body.length > 1_000_000) {
        reject(new Error("Request body is too large."));
      }
    });

    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function fetchGroqResponse(prompt) {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY environment variable is not set.");
  }

  let response;

  try {
    response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch (error) {
    throw new Error(`Network error while contacting Groq API: ${error.message}`);
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Groq API returned an invalid JSON response.");
  }

  if (!response.ok) {
    const apiMessage =
      data?.error?.message || `Groq API request failed with status ${response.status}.`;
    throw new Error(apiMessage);
  }

  const generatedText = data?.choices?.[0]?.message?.content;

  if (!generatedText || typeof generatedText !== "string") {
    throw new Error("Groq API returned an unexpected or empty response.");
  }

  return generatedText;
}

function sendHtml(res, statusCode, html) {
  res.writeHead(statusCode, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
}

const server = http.createServer(async (req, res) => {
  const { method, url: requestUrl } = req;
  const pathname = new URL(requestUrl, `http://${req.headers.host}`).pathname;

  try {
    if (method === "GET" && pathname === "/") {
      sendHtml(res, 200, renderPage());
      return;
    }

    if (method === "POST" && pathname === "/ai") {
      const body = await collectRequestBody(req);
      const prompt = parsePromptFromBody(body);

      if (!prompt) {
        sendHtml(res, 400, renderPage("", "Please enter a valid prompt."));
        return;
      }

      try {
        const aiResponse = await fetchGroqResponse(prompt);
        sendHtml(res, 200, renderPage(aiResponse));
      } catch (error) {
        sendHtml(res, 500, renderPage("", error.message));
      }

      return;
    }

    sendHtml(res, 404, renderPage("", "Page not found."));
  } catch (error) {
    sendHtml(res, 500, renderPage("", error.message || "Internal server error."));
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
