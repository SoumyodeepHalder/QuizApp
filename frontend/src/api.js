const KEY = "quizToken";

export const tokenStore = {
  get() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  },
  set(value) {
    try {
      value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY);
    } catch { /* storage unavailable: the session just won't survive a reload */ }
    memoryToken = value;
  },
};

let memoryToken = tokenStore.get();

// Turns Django REST error bodies into one readable message.
function errorMessage(data) {
  if (!data) return "Something went wrong. Is the Django server running?";
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${[].concat(messages).join(" ")}`)
    .join("\n");
}

export async function api(path, body) {
  const headers = { "Content-Type": "application/json" };
  if (memoryToken) headers.Authorization = `Token ${memoryToken}`;

  const res = await fetch(`/api/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event("session-expired"));
    throw new Error(errorMessage(data));
  }
  return data;
}
