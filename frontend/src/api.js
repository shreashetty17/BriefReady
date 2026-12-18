import { API_BASE, getAuthClient } from "./supabase.js";

async function request(path, options = {}) {
  const guestToken = window.sessionStorage.getItem("briefready_guest_token");
  const token = path === "/api/health" || guestToken ? null :
    (await (await getAuthClient()).auth.getSession()).data.session?.access_token;
  const res = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(guestToken && { "X-Demo-Token": guestToken }),
      ...options.headers,
    },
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
  listBriefs: () => request("/api/sessions"),
  setFavorite: (id, favorite) => request(`/api/sessions/${id}/favorite`, {
    method: "PATCH",
    body: JSON.stringify({ favorite }),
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
  updateApproval: (sessionId, action, feedback = "") =>
    request("/api/brief/approval", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, action, feedback }),
    }),
  clearSession: (sessionId) =>
    request(`/api/sessions/${sessionId}`, { method: "DELETE" }),
};
