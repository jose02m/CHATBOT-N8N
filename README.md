# Lunaris Chatbot 🌙

Asistente virtual tipo FAQ para una tienda ficticia llamada **Lunaris Store**, construido con:

- **React + Vite**
- **Tailwind CSS**
- **lucide-react** para iconos
- **n8n** como orquestador backend
- **OpenAI** como motor de IA

Permite a los usuarios hacer preguntas sobre envíos, horarios, devoluciones, etc., y obtener respuestas generadas por IA a través de un flujo en n8n.

---

## ✨ Features

- Interfaz de chat moderna tipo widget.
- Primer mensaje inicia desde abajo (estilo apps de mensajería).
- Scroll solo en el área de mensajes.
- Indicador de escritura del bot (tres puntitos animados).
- Doble check de “visto” en los mensajes del usuario.
- Botón **Enviar** con transición texto → icono mientras se envía.
- Persistencia del historial de chat en `localStorage`.
- Botón **Reiniciar** para limpiar la conversación.
- Integración con **n8n** mediante un webhook.
- Respuestas generadas por IA usando OpenAI (configurado dentro de n8n).

---

## 🧱 Arquitectura

```text
Usuario ──▶ Frontend (Vercel / React+Vite)
             │
             ▼
         Webhook HTTP
             │
             ▼
          n8n (Cloud / VPS / local)
             │
             ├─▶ Nodo HTTP Request a OpenAI
             │
             └─▶ Nodo Respond to Webhook (JSON: { reply })

