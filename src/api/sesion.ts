export interface UsuarioSesion {
  id: number;
  nombre: string;
  apellido?: string;
  email: string;
  rol: "ADMINISTRADOR" | "VENDEDOR" | "CLIENTE";
}

interface SesionGuardada {
  token: string;
  usuario: UsuarioSesion;
}

const CLAVE = "sesionSonidoVivo";

export function guardarSesion(token: string, usuario: UsuarioSesion) {
  const sesion: SesionGuardada = { token, usuario };
  sessionStorage.setItem(CLAVE, JSON.stringify(sesion));
}

function leerSesion(): SesionGuardada | null {
  try {
    const datos = sessionStorage.getItem(CLAVE);
    if (!datos) return null;
    const sesion = JSON.parse(datos) as SesionGuardada;
    if (!sesion?.token || !sesion?.usuario) return null;
    return sesion;
  } catch {
    return null;
  }
}

/** Revisa el campo exp del JWT (sin validar la firma; eso lo hace el backend). */
export function tokenExpirado(token: string): boolean {
  try {
    const parte = token.split(".")[1];
    if (!parte) return true;
    const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
    const relleno = "=".repeat((4 - (base64.length % 4)) % 4);
    const datos = JSON.parse(atob(base64 + relleno));
    return typeof datos.exp === "number" && datos.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function obtenerToken(): string | null {
  const sesion = leerSesion();
  if (!sesion) return null;
  if (tokenExpirado(sesion.token)) {
    cerrarSesion();
    return null;
  }
  return sesion.token;
}

export function obtenerUsuario(): UsuarioSesion | null {
  const sesion = leerSesion();
  if (!sesion || tokenExpirado(sesion.token)) return null;
  return sesion.usuario;
}

export function sesionActiva(): boolean {
  return obtenerToken() !== null;
}

export function cerrarSesion() {
  sessionStorage.removeItem(CLAVE);
}

export function esAdmin(usuario: UsuarioSesion | null = obtenerUsuario()) {
  return usuario?.rol === "ADMINISTRADOR";
}

export function esVendedor(usuario: UsuarioSesion | null = obtenerUsuario()) {
  return usuario?.rol === "VENDEDOR" || usuario?.rol === "ADMINISTRADOR";
}
