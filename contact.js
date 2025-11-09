// Simple client-side contact handling (no server)
const STORAGE_KEY = "bits_contact_messages";

function getMessages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    console.error("Failed to parse messages from localStorage", e);
    return [];
  }
}

function saveMessage(msg) {
  const messages = getMessages();
  messages.unshift(msg); // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

function clearMessages() {
  localStorage.removeItem(STORAGE_KEY);
}

function renderMessages(container) {
  const msgs = getMessages();
  container.innerHTML = "";
  if (!msgs.length) {
    container.textContent = "No saved messages.";
    return;
  }

  msgs.forEach((m) => {
    const el = document.createElement("div");
    el.className = "message";
    const name = document.createElement("div");
    name.textContent = m.name + " (" + m.email + ")";
    const when = document.createElement("small");
    when.textContent = new Date(m.date).toLocaleString();
    const msg = document.createElement("p");
    msg.textContent = m.message;

    el.appendChild(name);
    el.appendChild(when);
    el.appendChild(msg);
    container.appendChild(el);
  });
}

function isValidEmail(email) {
  // simple, permissive email check
  return /\S+@\S+\.\S+/.test(email);
}

window.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const toggle = document.getElementById("toggle-messages");
  const messagesContainer = document.getElementById("messages");
  const clearBtn = document.getElementById("clear-storage");

  renderMessages(messagesContainer);

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    status.textContent = "";

    const name = (document.getElementById("name").value || "").trim();
    const email = (document.getElementById("email").value || "").trim();
    const message = (document.getElementById("message").value || "").trim();

    if (!name) {
      status.textContent = "Please enter your name.";
      status.style.color = "red";
      return;
    }
    if (!email || !isValidEmail(email)) {
      status.textContent = "Please enter a valid email address.";
      status.style.color = "red";
      return;
    }
    if (!message) {
      status.textContent = "Please enter a message.";
      status.style.color = "red";
      return;
    }

    const entry = { name, email, message, date: new Date().toISOString() };
    try {
      saveMessage(entry);
      status.textContent = "Message saved locally. Thank you!";
      status.style.color = "green";
      form.reset();
      renderMessages(messagesContainer);
      // ensure messages are visible after submit
      messagesContainer.hidden = false;
      toggle.textContent = "Hide saved messages";
    } catch (err) {
      console.error(err);
      status.textContent = "Failed to save message.";
      status.style.color = "red";
    }
  });

  toggle.addEventListener("click", () => {
    const hidden = messagesContainer.hidden;
    messagesContainer.hidden = !hidden;
    toggle.textContent = hidden ? "Hide saved messages" : "Show saved messages";
    if (!messagesContainer.hidden) renderMessages(messagesContainer);
  });

  clearBtn.addEventListener("click", () => {
    if (!confirm("Clear all saved messages from this browser?")) return;
    clearMessages();
    renderMessages(messagesContainer);
    status.textContent = "Saved messages cleared.";
    status.style.color = "green";
  });
});
