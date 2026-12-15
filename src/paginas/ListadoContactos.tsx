import { useEffect, useState } from "react";
import { mensajeError } from "../api/config";
import { listarContactos, responderContacto, cambiarEstadoContacto, type Contacto } from "../api/contacto";

function ListadoContactos() {
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [borradores, setBorradores] = useState<Record<number, string>>({});
  const [enviando, setEnviando] = useState<number | null>(null);

  const cargar = async () => setContactos(await listarContactos());

  useEffect(() => { cargar().catch(() => alert("Error cargando mensajes")); }, []);

  const cambiar = async (id: number, estado: string) => {
    try { await cambiarEstadoContacto(id, estado); cargar(); }
    catch (e) { alert(mensajeError(e, "Error")); }
  };

  const responder = async (id: number) => {
    const texto = (borradores[id] ?? "").trim();
    if (texto.length < 3) {
      alert("Escribe una respuesta antes de enviarla");
      return;
    }
    setEnviando(id);
    try {
      await responderContacto(id, texto);
      setBorradores((b) => ({ ...b, [id]: "" }));
      await cargar();
    } catch (e) {
      alert(mensajeError(e, "No se pudo enviar la respuesta"));
    } finally {
      setEnviando(null);
    }
  };

  return (
    <div className="pagina pagina-admin">
      <div className="panel-sonido">
        <h2 className="titulo-panel">Mensajes de contacto</h2>

        {contactos.length === 0 && <p className="texto-tenue">No hay mensajes por ahora.</p>}

        {contactos.map((c) => (
          <div key={c.id} className="border border-secondary-subtle rounded p-3 mb-3">
            <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
              <div>
                <strong>#{c.id} · {c.asunto}</strong>
                <div className="small texto-tenue">
                  {c.nombre} · {c.email}
                  {c.telefono ? ` · ${c.telefono}` : ""}
                  {c.fechaEnvio ? ` · ${new Date(c.fechaEnvio).toLocaleString("es-CL")}` : ""}
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className={`badge ${c.estado === "ATENDIDO" ? "text-bg-success" : "text-bg-warning"}`}>
                  {c.estado}
                </span>
                <select
                  className="form-select form-select-sm"
                  style={{ width: "auto" }}
                  value={c.estado}
                  onChange={(e) => cambiar(c.id, e.target.value)}
                >
                  <option value="PENDIENTE">PENDIENTE</option>
                  <option value="ATENDIDO">ATENDIDO</option>
                </select>
              </div>
            </div>

            <p className="mb-2">{c.mensaje}</p>

            {c.respuesta ? (
              <div className="border-start border-3 border-warning ps-3">
                <div className="small texto-tenue">
                  Respuesta enviada
                  {c.fechaRespuesta ? ` · ${new Date(c.fechaRespuesta).toLocaleString("es-CL")}` : ""}
                </div>
                <p className="mb-0">{c.respuesta}</p>
              </div>
            ) : (
              <div className="mt-2">
                <textarea
                  className="form-control mb-2"
                  rows={3}
                  maxLength={1000}
                  placeholder="Escribe aquí la respuesta para el cliente..."
                  value={borradores[c.id] ?? ""}
                  onChange={(e) => setBorradores((b) => ({ ...b, [c.id]: e.target.value }))}
                />
                <button
                  className="btn btn-sonido btn-sm"
                  disabled={enviando === c.id}
                  onClick={() => responder(c.id)}
                >
                  {enviando === c.id ? "Enviando..." : "Responder"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
export default ListadoContactos;
