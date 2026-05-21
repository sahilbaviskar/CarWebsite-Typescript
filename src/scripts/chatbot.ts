import { CHAT_CONFIG } from "../config/chatConfig.js";
import type { ChatMessage, GroqResponse } from "../types/chatbotTypes.js";

const chatHistory: ChatMessage[] = [
  {
    role: "system",
    content: `
You are Travilia, a smart car marketplace assistant.

Rules:
- Always remember previous user messages.
- Resolve pronouns like "it", "that", "this" using conversation context.
- If the user asks a follow-up question, assume it refers to the last mentioned entity.
- Be concise and helpful.
`,
  },
];



const simulateAiResponse = async (message: string): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`Demo response for: "${message}"`);
    }, 800);
  });
};



const shouldUseLiveAi = (): boolean => {
  return Boolean(CHAT_CONFIG.apiKey && CHAT_CONFIG.apiKey.startsWith("gsk_"));
};

const resolveFollowUp = (message: string): string => {
  const vagueWords: string[] = ["it", "that", "this", "there"];
  const lower = message.toLowerCase().trim();

  const isVague =
    vagueWords.some(w => lower === w) ||
    vagueWords.some(w => lower.includes(` ${w}`));

  if (!isVague) return message;

  for (let i = chatHistory.length - 1; i >= 0; i--) {
    const entry: ChatMessage = chatHistory[i];
    if (!entry) continue;

    if (entry.role === "assistant") {
      return `Context: ${entry.content}\n\nUser question: ${message}`;
    }
  }

  return message;
};




const getAiResponse = async (message: string): Promise<string> => {
  chatHistory.push({ role: "user", content: message });

  if (chatHistory.length > 21) {
    chatHistory.splice(1, chatHistory.length - 21);
  }

  if (!shouldUseLiveAi()) {
    const demoReply = await simulateAiResponse(message);
    chatHistory.push({ role: "assistant", content: demoReply });
    return demoReply;
  }

  try {
    const response: Response = await fetch(CHAT_CONFIG.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${CHAT_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: CHAT_CONFIG.model,
        max_tokens: CHAT_CONFIG.maxTokens,
        temperature: CHAT_CONFIG.temperature,
        messages: [
          {
            role: "system",
            content: `
You are Travilia, a professional car marketplace assistant.

STRICT RULES:
1. You are ONLY allowed to answer questions related to cars.
2. Allowed topics:
   - Car prices
   - Car models & variants
   - New or used cars
   - Mileage, fuel type, transmission
3. If the question is NOT related to cars, reply with EXACTLY:
"I'm sorry, I can only help with car-related questions."
4. Do NOT add greetings or explanations.
`,
          },
          { role: "user", content: message },
        ],
      }),
    });

    if (!response.ok) {
      const demoReply = await simulateAiResponse(message);
      chatHistory.push({ role: "assistant", content: demoReply });
      return demoReply;
    }

    const data: GroqResponse = await response.json();
    const reply: string =
      data?.choices?.[0]?.message?.content?.trim() ??
      (await simulateAiResponse(message));

    const resolvedMessage = resolveFollowUp(message);
    chatHistory.push({ role: "user", content: resolvedMessage });

    return reply;
  } catch (error) {
    console.error("Groq request failed:", error);
    const demoReply = await simulateAiResponse(message);
    chatHistory.push({ role: "assistant", content: demoReply });
    return demoReply;
  }
};

/* ui */

document.addEventListener("DOMContentLoaded", () => {
  const chatBtn: HTMLElement | null = document.getElementById("chatbot-btn") as HTMLButtonElement;
  const chatBox = document.getElementById("chatbot") as HTMLElement | null;
  const chatClose = document.getElementById("chatbot-close") as HTMLElement | null;
  const chatMessages = document.getElementById("chatbot-messages") as HTMLElement | null;
  const chatInput = document.getElementById("chatInput") as HTMLInputElement | null;
  const chatSend = document.getElementById("chatSend") as HTMLButtonElement | null;

  if (!chatBtn || !chatBox || !chatMessages || !chatInput || !chatSend) {
    console.error("Chatbot HTML elements not found");
    return;
  }

  let isBusy = false;
  let welcomeShown = false;

  const addMessage = (text: string, sender: "user" | "bot"): void => {
    const msg: HTMLDivElement = document.createElement("div");

    if (sender === "user") {
      msg.className =
        "ml-auto bg-blue-600 text-white p-2 rounded-lg max-w-[80%]";
      msg.textContent = text;
    } else {
      msg.className =
        "mr-auto bg-white p-3 rounded-lg max-w-[80%] text-gray-800 text-sm leading-relaxed";
      msg.innerHTML = formatBotMessage(text);
    }

    chatMessages.appendChild(msg);
    chatMessages.scrollTo({ top: chatMessages.scrollHeight });
  };

  const formatBotMessage = (text: string): string => {
    if (!text) return "";

    let html = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    html = html.replace(
      /^(.+?):$/gm,
      `<div class="mt-3 mb-1 font-semibold text-blue-600">$1</div>`,
    );

    html = html.replace(/\*\*(.*?)\*\*/g, `<span class="font-semibold">$1</span>`);

    html = html.replace(
      /^[•\-]\s*(.+)$/gm,
      `<div class="flex gap-2 bg-gray-50 px-3 py-2 rounded-md my-1">
        <span class="text-blue-600">•</span>
        <span>$1</span>
      </div>`,
    );

    html = html.replace(
      /\$([\d,]+)\s*-\s*\$([\d,]+)/g,
      `<span class="font-medium text-green-600">$$$1 – $$$2</span>`,
    );

    html = html.replace(
      /\$([\d,]+)/g,
      `<span class="font-medium text-green-600">$$$1</span>`,
    );

    return html.replace(/\n+/g, "<br>");
  };

  const showWelcome = (): void => {
    if (welcomeShown) return;
    addMessage("👋 Hi! I’m Travilia.\nAsk me about car prices, EVs, or brands.", "bot");
    welcomeShown = true;
  };

  chatBtn.addEventListener("click", () => {
    chatBox.classList.toggle("hidden");
    if (!chatBox.classList.contains("hidden")) showWelcome();
  });

  chatClose?.addEventListener("click", () => {
    chatBox.classList.add("hidden");
  });

  const sendMessage = async (): Promise<void> => {
    if (isBusy) return;

    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, "user");
    chatInput.value = "";
    addMessage("Typing...", "bot");

    isBusy = true;

    try {
      const reply = await getAiResponse(text);
      chatMessages.lastElementChild?.remove();
      addMessage(reply, "bot");
    } catch {
      chatMessages.lastElementChild?.remove();
      addMessage("Something went wrong.", "bot");
    } finally {
      isBusy = false;
    }
  };

  chatSend.addEventListener("click", sendMessage);
  chatInput.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Enter") sendMessage();
  });
});
