# 🤖 AI Prompt Web Application

A small web app where you type a prompt and get an AI-generated answer. The Node.js server forwards prompts to the **Groq API** (`llama-3.3-70b-versatile` model) and returns the response to the browser.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)

## ✨ How it works

- `GET /` serves the front-end page (`random.html`)
- `POST /ai` sends your prompt to Groq and returns the AI's reply
- Built with Node's built-in `http` module (no framework)

## 🚀 Getting Started

```bash
git clone https://github.com/alokpaul369-cyber/AI-Prompt-Web-Application.git
cd AI-Prompt-Web-Application
npm install
```

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
PORT=3002
```

Then start the server:

```bash
npm start
```

The server runs at **http://localhost:3002**.

> Get a free API key at [console.groq.com](https://console.groq.com).

---

<p align="center">Made with ❤️ by <a href="https://github.com/alokpaul369-cyber">Alok Paul</a></p>
