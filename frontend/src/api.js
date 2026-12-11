const API_BASE = import.meta.env.VITE_API_BASE || "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const message =
      (payload && (payload.detail || payload.message)) ||
      `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return payload;
}

export const api = {
  health: () => request("/api/health"),
  restoreBrief: (briefId, accessToken) => request(`/api/saved-briefs/${briefId}/restore`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  }),
  getSession: (sessionId) => request(`/api/sessions/${sessionId}`),
  analyze: (requestText, privacyAcknowledged) =>
    request("/api/analyze", {
      method: "POST",
      body: JSON.stringify({
        request_text: requestText,
        privacy_acknowledged: privacyAcknowledged,
      }),
    }),
  preview: (sessionId, questionId, optionAId = null, optionBId = null) =>
    request("/api/preview", {
      method: "POST",
      body: JSON.stringify({
        session_id: sessionId,
        question_id: questionId,
        option_a_id: optionAId,
        option_b_id: optionBId,
      }),
    }),
  clarify: (sessionId, questionId, clientAnswer, selectedOptionId = null) =>
    request("/api/clarify", {
      method: "POST",
      body: JSON.stringify({
        session_id: sessionId,
        question_id: questionId,
        client_answer: clientAnswer,
        selected_option_id: selectedOptionId,
      }),
    }),
  undo: (sessionId) =>
    request("/api/undo", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId }),
    }),
  updateBrief: (sessionId, projectTitle, checklist) =>
    request("/api/brief", {
      method: "PATCH",
      body: JSON.stringify({
        session_id: sessionId,
        project_title: projectTitle,
        checklist,
      }),
    }),
  clearSession: (sessionId) =>
    request(`/api/sessions/${sessionId}`, { method: "DELETE" }),
};
