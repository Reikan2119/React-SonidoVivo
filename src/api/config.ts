import { cerrarSesion, obtenerToken } from "./sesion";

export const API = "http://localhost:8080/api";

/** Agrega el encabezado Authorization con el JWT de la sesión, si existe. */
export function cabecerasConToken(extra: Record<string, string> = {}): Record<string, string> {
  const token = obtenerToken();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
}

/** fetch que adjunta el JWT y cierra la sesión si el backend responde 401. */
export async function fetchConToken(url: string, opciones: RequestInit = {}): Promise<Response> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: cabecerasConToken((opciones.headers as Record<string, string>) ?? {}),
  });
  if (respuesta.status === 401) {
    cerrarSesion();
    window.location.href = "/login";
  }
  return respuesta;
}

export async function leerError(respuesta: Response, porDefecto: string): Promise<string> {
  try {
    const datos = await respuesta.json();
    return datos?.message || porDefecto;
  } catch {
    return porDefecto;
  }
}

export function mensajeError(error: unknown, porDefecto: string): string {
  if (error instanceof Error) {
    const texto = error.message.trim();
    if (texto === "" || texto.toLowerCase() === "failed to fetch") {
      return "No se pudo conectar con el servidor. Verifica tu conexión e intenta nuevamente.";
    }
    return texto;
  }
  return porDefecto;
}
