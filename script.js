
"use strict";

/* MAEVRO WEBSITE */

document.addEventListener("DOMContentLoaded", () => {
  // Footer year
  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Local backend URL
  // Change this URL after deploying your backend.
  const MAEVRO_API_URL = "https://maevro-eta.vercel.app/";

  // Chat elements
  const chatPanel = document.getElementById("maevroChat");
  const chatLauncher = document.getElementById("chatLauncher");
  const chatClose = document.getElementById("chatClose");
  const chatMessages = document.getElementById("chatMessages");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const chatSend = document.getElementById("chatSend");
  const chatQuick = document.getElementById("chatQuick");
  const chatWhatsApp = document.getElementById("chatWhatsApp");

  // Conversation history
  const conversation = [];

  // Open and close chat
  function toggleChat(open) {
    chatPanel.classList.toggle("open", open);

    chatPanel.setAttribute("aria-hidden", String(!open));
    chatLauncher.setAttribute("aria-expanded", String(open));

    if (open) {
      chatInput.focus();
    }
  }

  chatLauncher.addEventListener("click", () => {
    const isOpen = chatPanel.classList.contains("open");
    toggleChat(!isOpen);
  });

  chatClose.addEventListener("click", () => {
    toggleChat(false);
  });

  // Close chat with Escape key
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      toggleChat(false);
    }
  });

  // Add chat message safely
  function addMessage(text, role) {
    const bubble = document.createElement("div");

    bubble.className = `chat-msg ${role}`;
    bubble.textContent = text;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return bubble;
  }

  // Update WhatsApp enquiry link with conversation summary
  function updateWhatsAppLink() {
    const summary = conversation
      .slice(-10)
      .map(message => {
        const sender =
          message.role === "user" ? "Visitor" : "MAEVRO AI";

        return `${sender}: ${message.content}`;
      })
      .join("\n\n");

    const whatsappText =
      "Hi MAEVRO! I would like to discuss a website project.\n\n" +
      "Here is my conversation with MAEVRO AI:\n\n" +
      summary;

    chatWhatsApp.href =
      `https://wa.me/923085045170?text=${encodeURIComponent(whatsappText)}`;
  }

  // Show typing indicator
  function showTyping() {
    const typing = document.createElement("div");

    typing.className = "chat-typing";
    typing.id = "maevroTyping";
    typing.textContent = "MAEVRO AI is typing...";

    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return typing;
  }

  // Send message to backend
  async function sendMessage(message) {
    const cleanMessage = message.trim();

    if (!cleanMessage || chatSend.disabled) {
      return;
    }

    // Display visitor message
    addMessage(cleanMessage, "user");

    conversation.push({
      role: "user",
      content: cleanMessage
    });

    chatInput.value = "";
    chatSend.disabled = true;
    chatInput.disabled = true;

    chatQuick.style.display = "none";

    const typing = showTyping();

    try {
      const response = await fetch(
        `${MAEVRO_API_URL}/api/chat`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            messages: conversation.slice(-12)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to get an AI response."
        );
      }

      if (!data.reply) {
        throw new Error("The AI returned an empty response.");
      }

      // Save AI response
      conversation.push({
        role: "assistant",
        content: data.reply
      });

      // Display AI response
      addMessage(data.reply, "bot");

      // Update WhatsApp handoff link
      updateWhatsAppLink();

    } catch (error) {
      console.error("MAEVRO chatbot error:", error);

      addMessage(
        "Sorry! MAEVRO AI is temporarily unavailable. Please try again in a moment or contact us directly on WhatsApp: +92 308 5045170.",
        "bot"
      );

    } finally {
      typing.remove();

      chatSend.disabled = false;
      chatInput.disabled = false;

      chatInput.focus();
    }
  }

  // Form submission
  chatForm.addEventListener("submit", event => {
    event.preventDefault();

    sendMessage(chatInput.value);
  });

  // Quick suggestion buttons
  chatQuick.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      sendMessage(button.dataset.message);
    });
  });

  // Prepare initial WhatsApp link
  updateWhatsAppLink();
});
