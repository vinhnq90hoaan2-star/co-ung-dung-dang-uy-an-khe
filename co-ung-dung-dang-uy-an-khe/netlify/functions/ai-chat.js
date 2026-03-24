const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const DISCLAIMER =
  "Nội dung do AI gợi ý, chuyên viên cần kiểm tra trước khi ban hành.";

function getToken(event) {
  const auth = event.headers.authorization || event.headers.Authorization || "";
  return auth.startsWith("Bearer ") ? auth.replace("Bearer ", "").trim() : "";
}

function createFallbackReply(message) {
  return `Hệ thống AI tạm thời chưa phản hồi từ Coze. Dưới đây là gợi ý mẫu để chuyên viên tham khảo đối với yêu cầu: "${message}"

THÔNG BÁO

Về việc triển khai nội dung công tác theo yêu cầu chuyên môn

Căn cứ nhiệm vụ được giao;
Căn cứ yêu cầu công việc thực tế;

Đề nghị các bộ phận, cá nhân có liên quan nghiên cứu, tham mưu và tổ chức triển khai thực hiện theo đúng chức năng, nhiệm vụ; đồng thời báo cáo kết quả thực hiện về Văn phòng để tổng hợp.

Nơi nhận:
- Các bộ phận liên quan;
- Lưu: VT.

Chuyên viên cần kiểm tra nội dung trước khi ban hành.`;
}

async function callCozeWithTimeout(url, options, timeoutMs = 20000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    const data = await response.json();
    return { response, data };
  } finally {
    clearTimeout(timeout);
  }
}

function extractReply(data) {
  if (!data) return "";

  if (typeof data === "string") return data;

  if (data.messages && Array.isArray(data.messages)) {
    const textParts = data.messages
      .filter((m) => m.type === "answer" || m.role === "assistant")
      .map((m) => m.content || "")
      .filter(Boolean);

    if (textParts.length) return textParts.join("\n");
  }

  if (data.data && Array.isArray(data.data)) {
    const textParts = data.data
      .map((item) => item.content || item.answer || "")
      .filter(Boolean);
    if (textParts.length) return textParts.join("\n");
  }

  if (data.reply) return data.reply;
  if (data.content) return data.content;
  if (data.answer) return data.answer;
  if (data.message) return data.message;

  return "";
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true })
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: "Phương thức không được hỗ trợ." })
    };
  }

  const token = getToken(event);
  if (!token || !token.startsWith("demo-token-")) {
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ message: "Bạn chưa đăng nhập." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const message = String(body.message || "").trim();
    const sessionId = String(body.sessionId || "").trim() || `session_${Date.now()}`;
    const userId = String(body.userId || "").trim() || token.replace("demo-token-", "");
    const conversationId =
      String(body.conversationId || "").trim() || `conv_${Date.now()}`;

    if (!message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          message: "Nội dung câu hỏi không được để trống."
        })
      };
    }

    const cozeToken = process.env.COZE_API_TOKEN;
    const cozeBotId = process.env.COZE_BOT_ID;

    if (!cozeToken || !cozeBotId) {
      console.error("[AI-CHAT] Thiếu COZE_API_TOKEN hoặc COZE_BOT_ID");

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          reply: createFallbackReply(message),
          disclaimer: DISCLAIMER,
          meta: {
            source: "fallback",
            reason: "missing_env"
          }
        })
      };
    }

    const systemPrompt = [
      "Bạn là trợ lý AI hỗ trợ chuyên viên hành chính tại Đảng ủy phường An Khê - Tp Đà Nẵng.",
      "Yêu cầu trả lời bằng tiếng Việt, văn phong hành chính, ngắn gọn, rõ ràng, trang trọng.",
      "Không tự bịa căn cứ pháp lý.",
      "Nếu thiếu dữ liệu đầu vào, hãy nêu rõ thông tin cần bổ sung.",
      "Cuối mỗi câu trả lời phải thêm đúng câu: Chuyên viên cần kiểm tra nội dung trước khi ban hành."
    ].join(" ");

    const payload = {
      bot_id: cozeBotId,
      user_id: userId,
      conversation_id: conversationId,
      additional_messages: [
        {
          role: "user",
          content: `${systemPrompt}\n\nYêu cầu của chuyên viên:\n${message}`,
          content_type: "text"
        }
      ],
      auto_save_history: true
    };

    console.log("[AI-CHAT] Sending request to Coze", {
      userId,
      sessionId,
      conversationId
    });

    const { response, data } = await callCozeWithTimeout(
      "https://api.coze.com/open_api/v2/chat",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cozeToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      },
      20000
    );

    if (!response.ok) {
      console.error("[AI-CHAT] Coze error", response.status, data);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          reply: createFallbackReply(message),
          disclaimer: DISCLAIMER,
          meta: {
            source: "fallback",
            reason: "coze_http_error",
            status: response.status
          }
        })
      };
    }

    let reply = extractReply(data).trim();

    if (!reply) {
      reply = createFallbackReply(message);
    }

    if (!reply.includes("Chuyên viên cần kiểm tra nội dung trước khi ban hành.")) {
      reply = `${reply}\n\nChuyên viên cần kiểm tra nội dung trước khi ban hành.`;
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply,
        disclaimer: DISCLAIMER,
        conversationId,
        sessionId
      })
    };
  } catch (error) {
    console.error("[AI-CHAT] Exception", error);

    const safeMessage = (() => {
      try {
        const body = JSON.parse(event.body || "{}");
        return String(body.message || "").trim();
      } catch (_) {
        return "";
      }
    })();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: createFallbackReply(safeMessage || "soạn thảo văn bản hành chính"),
        disclaimer: DISCLAIMER,
        meta: {
          source: "fallback",
          reason: error.name === "AbortError" ? "timeout" : "exception"
        }
      })
    };
  }
};
