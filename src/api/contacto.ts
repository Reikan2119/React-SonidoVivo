import { API, fetchConToken, leerError } from "./config";

export interface Contacto {
  id: number;
  nombre: string;
  email: string;
  telefono?: string | null;
  asunto: string;
  mensaje: string;
  estado: string;
  fechaEnvio: string;
  respuesta?: string | null;
  fechaRespuesta?: string | null;
}

export async function enviarContacto(datos: {
  nombre: string;
  email: string;
  telefono?: string;
  asunto: string;
  mensaje: string;
}): Promise<Contacto> {
  const r = await fetch(`${API}/contactos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (!r.ok) throw new Error(await leerError(r, "No se pudo enviar el mensaje"));
  return r.json();
}

export async function listarContactos(): Promise<Contacto[]> {
  const r = await fetchConToken(`${API}/contactos`);
  if (!r.ok) throw new Error(await leerError(r, "No se pudieron cargar los mensajes"));
  return r.json();
}

export async function cambiarEstadoContacto(id: number, estado: string): Promise<Contacto> {
  const r = await fetchConToken(`${API}/contactos/${id}/estado?estado=${encodeURIComponent(estado)}`, { method: "PUT" });
  if (!r.ok) throw new Error(await leerError(r, "No se pudo cambiar el estado"));
  return r.json();
}

export async function responderContacto(id: number, respuesta: string): Promise<Contacto> {
  const r = await fetchConToken(`${API}/contactos/${id}/respuesta`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ respuesta }),
  });
  if (!r.ok) throw new Error(await leerError(r, "No se pudo enviar la respuesta"));
  return r.json();
}

export async function listarMisContactos(): Promise<Contacto[]> {
  const r = await fetchConToken(`${API}/contactos/mios`);
  if (!r.ok) throw new Error(await leerError(r, "No se pudieron cargar tus mensajes"));
  return r.json();
}