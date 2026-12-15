import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mensajeError } from "../api/config";
import { listarMisContactos, type Contacto } from "../api/contacto";
import { obtenerUsuario } from "../api/sesion";

function MisMensajes() {
  const usuario = obtenerUsuario();
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarMisContactos()
      .then(setContactos)
      .catch((e) => setError(mensajeError(e, "No se pudieron cargar tus mensajes")))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="pagina pagina-mensajes">
      <header className="encabezado-pagina">
        <div className="container">
          <h1>Mis mensajes</h1>
        </div>
      </header>

      <div className="container pb-5">
        {cargando && <p className="estado-carga">Cargando tus mensajes...</p>}
        {error && <p className="estado-carga text-danger">{error}</p>}

        {!cargando && !error && contactos.length === 0 && (
          <div className="panel-sonido panel-vacio">
            <p className="mb-4">
              No tienes mensajes enviados con el correo {usuario?.email}.
            </p>
            <Link to="/contacto" className="btn btn-sonido">Enviar una consulta</Link>
          </div>
        )}

        {contactos.map((c) => (
          <div className="panel-sonido mb-3" key={c.id}>
            <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
              <strong>{c.asunto}</strong>
              <span className={`badge ${c.respuesta ? "text-bg-success" : "text-bg-warning"}`}>
                {c.respuesta ? "RESPONDIDO" : "PENDIENTE"}
              </span>
            </div>
            <div className="small texto-tenue mb-2">
              Enviado el {c.fechaEnvio ? new Date(c.fechaEnvio).toLocaleString("es-CL") : ""}
            </div>
            <p className="mb-3">{c.mensaje}</p>

            {c.respuesta ? (
              <div className="border-start border-3 border-warning ps-3">
                <div className="small texto-tenue">
                  Respuesta de SonidoVivo
                  {c.fechaRespuesta ? ` · ${new Date(c.fechaRespuesta).toLocaleString("es-CL")}` : ""}
                </div>
                <p className="mb-0">{c.respuesta}</p>
              </div>
            ) : (
              <p className="texto-tenue small mb-0">Aún no tienes respuesta para este mensaje.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
export default MisMensajes;
