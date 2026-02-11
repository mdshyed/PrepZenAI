const { GoogleGenAI } = require("@google/genai");
const {questionAnswerPrompt, conceptExplainPrompt} = require("../utils/prompts");
const { response } = require("express");

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

//Generate Interview Questions
const generateInterviewQuestions = async (req, res) => {
  try {
    const { role, experience, topicsToFocus, numberOfQuestions } = req.body;

    if (!role || !experience || !topicsToFocus || !numberOfQuestions) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const prompt = questionAnswerPrompt(
      role,
      experience,
      topicsToFocus,
      numberOfQuestions
    );

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-lite",
      contents: prompt,
    });

    let rawText = response.text;

    const cleanedText = rawText
      .replace(/^```json\s*/, "")
      .replace(/```$/, "")
      .trim();

    const data = JSON.parse(cleanedText);
    res.status(200).json(data);
  } catch (error) {
    console.error("AI Question Error:", error);

    const msg =
      typeof error?.message === "string" ? error.message.toLowerCase() : "";

    const isQuotaError =
      error?.status === 429 ||
      error?.status === "RESOURCE_EXHAUSTED" ||
      msg.includes("quota exceeded");

    const isKeyError =
      error?.status === 400 && msg.includes("api key not valid");

    if (isQuotaError || isKeyError) {
      // Graceful fallback: return simple mock questions so UI still works
      const { role, topicsToFocus } = req.body || {};
      const topicLabel = topicsToFocus || role || "this role";

      const fallbackQuestions = [
        {
          question: `What are the key responsibilities of a ${topicLabel}?`,
          answer:
            "Discuss the main areas of responsibility, typical tasks, and how this role fits into a modern engineering team.",
        },
        {
          question: `Which core concepts should a candidate master for ${topicLabel}?`,
          answer:
            "List and briefly explain the most important concepts, tools, and patterns required for success in this role.",
        },
        {
          question: `How would you approach a real-world project as a ${topicLabel}?`,
          answer:
            "Describe how you would break down requirements, design the solution, choose technologies, and ensure quality.",
        },
      ];

      return res.status(200).json(fallbackQuestions);
    }

    res
      .status(500)
      .json({ message: "Failed to generate questions", error: error.message });
  }
};

//Generate Concept Explanation
const generateConceptExplanation = async (req, res) => {
  const MAX_RETRIES = 3;   // retry up to 3 times
  const RETRY_DELAY = 1500; // ms

  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    const prompt = conceptExplainPrompt(question);

    // Retry wrapper
    const callAI = async (retriesLeft = MAX_RETRIES) => {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.0-flash-lite",
          contents: prompt,
        });

        let rawText = response.text;

        const cleanedText = rawText
          .replace(/^```json\s*/, "")
          .replace(/```$/, "")
          .trim();

        return JSON.parse(cleanedText);
      } catch (error) {
        // Handle overloaded model (503)
        if (error.status === 503 && retriesLeft > 0) {
          console.warn(`Model overloaded, retrying in ${RETRY_DELAY}ms...`);
          await new Promise((r) => setTimeout(r, RETRY_DELAY));
          return callAI(retriesLeft - 1);
        }
        throw error; // Other errors or retries exhausted
      }
    };

    const data = await callAI();
    res.status(200).json(data);

  } catch (error) {
    console.error("AI Error:", error);

    const msg =
      typeof error?.message === "string" ? error.message.toLowerCase() : "";

    const isQuotaError =
      error?.status === 429 ||
      error?.status === "RESOURCE_EXHAUSTED" ||
      msg.includes("quota exceeded");

    const isKeyError =
      error?.status === 400 && msg.includes("api key not valid");

    if (isQuotaError || isKeyError) {
      // Graceful fallback explanation so the UI keeps working even without AI quota or with invalid key
      const questionText = req.body?.question || "the selected concept";

      const fallback = {
        title: "Concept explanation (offline mode)",
        explanation: `Your AI quota is currently exhausted or the API key is invalid, so this is a static explanation for "${questionText}".

1. **What this concept is about**
   - Describe the idea in simple words.
   - Explain why it's useful in real projects.

2. **How it typically works**
   - Break the concept into 2–3 clear steps.
   - Mention any important rules, constraints, or trade‑offs.

3. **How you might explain it in an interview**
   - Start with a one‑sentence definition.
   - Add a short example or scenario from your experience.
   - Finish with any best practices or common pitfalls.

Once you add a Gemini API key with available quota, this answer will be replaced by a fully AI‑generated explanation tailored to your exact question.`,
      };

      return res.status(200).json(fallback);
    }

    // Provide a friendly message for other errors
    const message =
      error.status === 503
        ? "AI model is currently overloaded. Please try again later."
        : "Failed to generate explanation. Please try again.";

    res.status(500).json({ message, error: error.message });
  }
};


module.exports = {
    generateInterviewQuestions,
    generateConceptExplanation,
}