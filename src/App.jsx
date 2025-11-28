import { useEffect, useRef, useState } from "react";
import { Bot, Send, CheckCheck, RotateCcw } from "lucide-react";

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

function App() {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem("lunaris-chat");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("No se pudo leer el chat guardado:", e);
    }

    // Si no hay nada guardado, usamos el mensaje inicial por defecto
    return [
      {
        id: 1,
        sender: "bot",
        text: "¡Hola! Soy Luna 🌙, la asistente de Lunaris Store. ¿En qué puedo ayudarte hoy?",
      },
    ];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const scrollContainerRef = useRef(null);

  const scrollToBottom = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    try {
      localStorage.setItem("lunaris-chat", JSON.stringify(messages));
    } catch (e) {
      console.error("No se pudo guardar el chat:", e);
    }
  }, [messages]);

  const addMessage = (sender, text) => {
    setMessages((prev) => [...prev, { id: prev.length + 1, sender, text }]);
  };

  const clearChat = () => {
    const initialMessage = {
      id: 1,
      sender: "bot",
      text: "¡Hola! Soy Luna 🌙, la asistente de Lunaris Store. ¿En qué puedo ayudarte hoy?",
    };

    setMessages([initialMessage]);

    try {
      localStorage.setItem("lunaris-chat", JSON.stringify([initialMessage]));
    } catch (e) {
      console.error("No se pudo limpiar el chat:", e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    addMessage("user", trimmed);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "demo-user-1",
          message: trimmed,
        }),
      });

      if (!res.ok) {
        addMessage(
          "bot",
          "Ups, hubo un error al hablar con el servidor 😓 Inténtalo de nuevo en unos segundos."
        );
      } else {
        const data = await res.json();
        addMessage(
          "bot",
          data.reply || "No he podido generar una respuesta en este momento 🙈"
        );
      }
    } catch (err) {
      console.error(err);
      addMessage(
        "bot",
        "No pude conectarme con el servidor. ¿Estás seguro de que n8n está encendido? 🌐"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center flex-col items-center bg-slate-950 px-4 py-14">
      <div className="w-full max-w-md bg-slate-900 rounded-3xl border border-slate-700 shadow-2xl flex flex-col max-h-[80vh] overflow-hidden">
        {/* HEADER */}
        <header className="flex items-center justify-between gap-3 px-4 py-3 bg-linear-to-r from-indigo-500 to-violet-500">
          {/* Lado izquierdo: avatar + título */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-900/30 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="text-white">
              <h1 className="text-sm font-semibold">
                Luna • Asistente Lunaris
              </h1>
              <p className="text-xs text-indigo-100/90">
                Pregúntame sobre envíos, horarios y devoluciones.
              </p>
            </div>
          </div>

          {/* Lado derecho: botón reset */}
          <button
            type="button"
            onClick={clearChat}
            className="flex items-center gap-1 text-xs text-indigo-100/90 bg-indigo-600/40 hover:bg-indigo-700/60 px-2.5 py-1 rounded-full border border-indigo-200/40 transition"
            title="Reiniciar conversación"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
        </header>

        {/* ÁREA DE MENSAJES */}
        <main
          className="flex-1 px-3 py-3 overflow-y-auto"
          ref={scrollContainerRef}
        >
          <div className="flex flex-col justify-end min-h-full gap-3 pb-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2 ${
                  msg.sender === "user" ? "justify-end" : ""
                }`}
              >
                {/* Avatar bot */}
                {msg.sender === "bot" && (
                  <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center mt-1">
                    <Bot className="w-4 h-4 text-indigo-300" />
                  </div>
                )}

                {/* Burbuja */}
                <div
                  className={`max-w-[78%] text-sm px-3 py-2 rounded-2xl whitespace-pre-wrap leading-relaxed shadow-sm ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-slate-800 text-slate-50 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {/* Check */}
                {msg.sender === "user" && (
                  <CheckCheck className="mt-auto ml-1 w-4 h-4 text-indigo-300" />
                )}
              </div>
            ))}

            {/* Indicador de escritura */}
            {loading && (
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center mt-1">
                  <Bot className="w-4 h-4 text-indigo-300" />
                </div>
                <div className="typing-bubble">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* TEXTO INFERIOR */}
        <div className="px-4 pb-1 text-[11px] text-slate-400">
          Este chatbot usa n8n + IA para responder FAQs de Lunaris Store.
        </div>

        {/* INPUT + BOTÓN */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-3 py-3 border-t border-slate-800 bg-slate-950/90"
        >
          <input
            type="text"
            className="flex-1 text-sm px-3 py-2 rounded-full border border-slate-700 bg-slate-900/80 text-slate-100 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Escribe tu pregunta..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="relative w-24 h-10 rounded-full bg-indigo-500 text-white overflow-hidden flex items-center justify-center disabled:opacity-60 disabled:cursor-default transition-colors hover:bg-indigo-600"
          >
            {/* Texto ENVIAR */}
            <span
              className={`absolute inset-0 flex items-center justify-center text-sm font-medium transition-transform duration-200 ${
                loading
                  ? "-translate-x-full opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              Enviar
            </span>

            {/* Icono SEND */}
            <span
              className={`absolute inset-0 flex items-center justify-center transition-transform duration-200 ${
                loading
                  ? "translate-x-0 opacity-100"
                  : "translate-x-full opacity-0"
              }`}
            >
              <Send className="w-4 h-4" />
            </span>
          </button>
        </form>
      </div>
      <p className="mt-4 px-4 text-[10px] text-slate-500 text-center">
        © 2024 Lunaris Store. Todos los derechos reservados.
      </p>
    </div>
  );
}

export default App;
