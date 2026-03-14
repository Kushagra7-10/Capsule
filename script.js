document.addEventListener("DOMContentLoaded", () => {

    console.log("✅ Script loaded");

    const sendBtn = document.getElementById("sendBtn");
    const chatMessages = document.getElementById("chatMessages");
    const glassBox = document.getElementById("glassBox");

    if (!sendBtn) {
        console.error("❌ Send button not found!");
        return;
    }

    async function sendMessage() {

        const input = document.getElementById("chatInput"); // grab fresh
        const rawValue = input.value;

        console.log("🔥 Button clicked");
        console.log("Input raw value:", rawValue);

        const text = rawValue.trim();

        if (!text) {
            console.log("⚠️ Empty input");
            return;
        }

        console.log("📤 Sending:", text);

        glassBox.classList.add("active");

        const userMsg = document.createElement("div");
        userMsg.classList.add("message", "user-message");
        userMsg.innerText = text;
        chatMessages.appendChild(userMsg);

        input.value = "";

        const loading = document.createElement("div");
        loading.classList.add("message");
        loading.innerText = "Thinking...";
        chatMessages.appendChild(loading);

        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const response = await fetch("/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text })
            });

            console.log("📥 Response status:", response.status);

            const data = await response.json();

            loading.remove();

            const botMsg = document.createElement("div");
            botMsg.classList.add("message");
            botMsg.innerText = data.reply || "No reply received.";
            chatMessages.appendChild(botMsg);

            chatMessages.scrollTop = chatMessages.scrollHeight;

        } catch (error) {
            console.error("❌ Fetch error:", error);
            loading.innerText = "Error connecting to server.";
        }
    }

    // Click event
    sendBtn.addEventListener("click", (e) => {
        e.preventDefault();
        sendMessage();
    });

    // Enter key support
    document.getElementById("chatInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            sendMessage();
        }
    });

});