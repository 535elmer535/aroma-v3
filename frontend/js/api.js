// js/api.js — URL base de la API
const API_BASE =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000"
    : "https://aroma-backend.onrender.com";

// El backend ya devuelve { ok, datos, error } — solo lo retornamos tal cual
async function apiGet(ruta) {
  try {
    const res = await fetch(API_BASE + ruta);
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      error: "No se pudo conectar con el servidor: " + err.message,
    };
  }
}

async function apiPost(ruta, body) {
  try {
    const res = await fetch(API_BASE + ruta, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      error: "No se pudo conectar con el servidor: " + err.message,
    };
  }
}

async function apiPut(ruta, body) {
  try {
    const res = await fetch(API_BASE + ruta, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      error: "No se pudo conectar con el servidor: " + err.message,
    };
  }
}

async function apiDelete(ruta) {
  try {
    const res = await fetch(API_BASE + ruta, { method: "DELETE" });
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      error: "No se pudo conectar con el servidor: " + err.message,
    };
  }
}
