# Study Companion

A single-page React app that uses the Groq API to explain topics at different difficulty levels.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Add your Groq API key**
   - Copy `.env.example` to `.env` (or edit `.env` directly)
   - Replace `YOUR_KEY_HERE` with your Groq API key
   - Get a key at [console.groq.com](https://console.groq.com)

3. **Run the app**
   ```bash
   npm run dev
   ```

4. Open the URL shown in the terminal (usually `http://localhost:5173`)

## Usage

- Enter a topic or concept in the text box
- Select a level: Beginner, Exam Ready, or Real Life Analogy
- Click **Explain** to get an AI-generated explanation with examples, practice questions, and resources
