import { createClient } from "@supabase/supabase-js";

export const API_BASE = import.meta.env.VITE_API_BASE || "";

let clientPromise;

export function getAuthClient() {
  if (!clientPromise) {
    clientPromise = fetch(`${API_BASE}/api/health`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Sign-in is temporarily unavailable.");
        const { auth } = await response.json();
        if (!auth) throw new Error("Sign-in is temporarily unavailable.");
        return createClient(auth.url, auth.key);
      })
      .catch((error) => {
        clientPromise = undefined;
        throw error;
      });
  }
  return clientPromise;
}
