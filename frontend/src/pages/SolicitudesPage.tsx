import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { obtenerCajaActual } from "../services/cajaApi";

import {
  obtenerSolicitudes,
  aceptarSolicitud,
  rechazarSolicitud,
  actualizarEstadoSolicitud,
  aprobarCancelacion,
  rechazarCancelacion,
  cobrarSolicitud,
} from "../services/solicitudesApi";

import type { SolicitudAdministrativa } from "../types/solicitudes";

import ConfirmDialog from "../components/solicitudes/ConfirmDialog";
import SolicitudesResumen from "../components/solicitudes/SolicitudesResumen";

import SolicitudesFiltros, {
  type FiltroEstado,
} from "../components/solicitudes/SolicitudesFiltros";

import SolicitudesTabla, {
  type AccionSolicitud,
} from "../components/solicitudes/SolicitudesTabla";

import SolicitudDetalleModal from "../components/solicitudes/SolicitudDetalleModal";
import SolicitudRechazoModal from "../components/solicitudes/SolicitudRechazoModal";
import SolicitudCancelacionModal from "../components/solicitudes/SolicitudCancelacionModal";
import SolicitudCobroModal from "../components/solicitudes/SolicitudCobroModal";

import { mensajeError, moneda } from "../components/solicitudes/utilidades";

type Modal = {
  tipo:
    | "detalle"
    | "rechazar"
    | "cancelacion"
    | "cobrar"
    | "aceptar"
    | "preparar"
    | "lista";
  solicitud: SolicitudAdministrativa;
};

const confirmaciones = {
  aceptar: {
    titulo: "Aceptar solicitud",
    mensaje:
      "Se reservarán los productos del pedido y se descontarán las existencias del inventario.",
    boton: "Aceptar solicitud",
    variante: "warning",
  },
  preparar: {
    titulo: "Preparar pedido",
    mensaje:
      "El cliente podrá consultar que su pedido se encuentra en preparación.",
    boton: "Iniciar preparación",
    variante: "primary",
  },
  lista: {
    titulo: "Pedido listo",
    mensaje:
      "El cliente podrá consultar que su pedido está listo para recoger y realizar el pago en caja.",
    boton: "Marcar como listo",
    variante: "success",
  },
} as const;

export default function SolicitudesPage() {
  const { token } = useAuth();

  const [solicitudes, setSolicitudes] = useState<
    SolicitudAdministrativa[]
  >([]);

  const [cajaAbierta, setCajaAbierta] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);

  const [error, setError] = useState("");
  const [errorModal, setErrorModal] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<FiltroEstado>("TODOS");
  const [cancelaciones, setCancelaciones] = useState(false);

  const [modal, setModal] = useState<Modal | null>(null);

  const bloqueo = useRef(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    setCajaAbierta(false);

    try {
      if (!token) {
        throw new Error("No existe una sesión activa");
      }

      const [lista, caja] = await Promise.allSettled([
        obtenerSolicitudes(token),
        obtenerCajaActual(token),
      ]);

      if (lista.status === "fulfilled") {
        setSolicitudes(lista.value.solicitudes);
      } else {
        setSolicitudes([]);
        throw lista.reason;
      }

      if (caja.status === "fulfilled") {
        setCajaAbierta(
          caja.value?.caja?.estado === "ABIERTA",
        );
      } else {
        setError(
          `No se pudo consultar la caja: ${mensajeError(caja.reason)}`,
        );
      }
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    void Promise.resolve().then(cargar);
  }, [cargar]);

  async function ejecutar(
    operacion: (t: string) => Promise<{ mensaje: string }>,
    esModal = false,
    esCobro = false,
  ) {
    if (!token || bloqueo.current) return;

    bloqueo.current = true;

    setProcesando(true);
    setError("");
    setErrorModal("");
    setMensaje("");

    try {
      const resultado = await operacion(token);

      setMensaje(resultado.mensaje);
      setModal(null);

      await cargar();
    } catch (e) {
      const texto =
        mensajeError(e) +
        (esCobro
          ? ". Actualiza el listado antes de volver a intentar el cobro."
          : "");

      if (esCobro) {
        await cargar();
        setModal(null);
        setError(texto);
      } else if (esModal) {
        setErrorModal(texto);
      } else {
        setError(texto);
      }
    } finally {
      bloqueo.current = false;
      setProcesando(false);
    }
  }

  function accion(
    solicitud: SolicitudAdministrativa,
    a: AccionSolicitud,
  ) {
    if (cargando || procesando || bloqueo.current) return;

    setErrorModal("");

    setModal({
      tipo: a,
      solicitud,
    });
  }

  function confirmarAccion() {
    if (!modal || bloqueo.current) return;

    const { tipo, solicitud } = modal;
    const id = solicitud.id_solicitud;

    if (tipo === "aceptar") {
      void ejecutar(
        (t) => aceptarSolicitud(id, t),
        true,
      );

      return;
    }

    if (tipo === "preparar" || tipo === "lista") {
      void ejecutar(
        (t) =>
          actualizarEstadoSolicitud(
            id,
            {
              estado:
                tipo === "preparar"
                  ? "EN_PREPARACION"
                  : "LISTA",
            },
            t,
          ),
        true,
      );
    }
  }

  const cerrar = () => {
    if (bloqueo.current) return;

    setModal(null);
    setErrorModal("");
  };

  const q = busqueda.trim().toLocaleLowerCase("es-MX");

  const filtradas = solicitudes.filter(
    (s) =>
      (estado === "TODOS" || s.estado === estado) &&
      (!cancelaciones ||
        s.estado_cancelacion === "SOLICITADA") &&
      (!q ||
        [
          s.folio,
          s.nombre_cliente,
          s.correo_cliente,
          s.telefono_cliente,
          ...s.productos.map((p) => p.nombre_producto),
        ].some((v) =>
          v?.toLocaleLowerCase("es-MX").includes(q),
        )),
  );

  const confirmacion =
    modal?.tipo === "aceptar" ||
    modal?.tipo === "preparar" ||
    modal?.tipo === "lista"
      ? confirmaciones[modal.tipo]
      : null;

  return (
    <div className="space-y-5 text-frizalia-text">
      <header>
        <h1 className="text-2xl font-bold">Solicitudes</h1>

        <p className="mt-1 text-sm text-frizalia-muted">
          Administra pedidos, preparación, cancelaciones y
          cobros presenciales.
        </p>
      </header>

      <p
        className={`rounded-xl p-3 text-sm font-medium ${
          cajaAbierta
            ? "bg-emerald-50 text-emerald-800"
            : "bg-amber-50 text-amber-800"
        }`}
      >
        {cargando
          ? "Consultando caja…"
          : cajaAbierta
            ? "Caja abierta · Cobros en efectivo habilitados"
            : "Sin caja abierta verificada · Cobros deshabilitados"}
      </p>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-red-800"
        >
          {error}
        </p>
      )}

      {mensaje && (
        <p
          role="status"
          className="rounded-xl bg-emerald-50 p-3 text-emerald-800"
        >
          {mensaje}
        </p>
      )}

      <SolicitudesResumen solicitudes={solicitudes} />

      <section className="rounded-xl border border-frizalia-soft-pink bg-white">
        <SolicitudesFiltros
          busqueda={busqueda}
          estado={estado}
          cancelaciones={cancelaciones}
          ocupado={cargando || procesando}
          cambiarBusqueda={setBusqueda}
          cambiarEstado={setEstado}
          cambiarCancelaciones={setCancelaciones}
          actualizar={() => void cargar()}
        />

        {cargando ? (
          <p className="p-6 text-center text-frizalia-muted">
            Cargando solicitudes…
          </p>
        ) : (
          <SolicitudesTabla
            solicitudes={filtradas}
            cajaAbierta={cajaAbierta}
            ocupado={procesando}
            accion={accion}
          />
        )}

        <p className="border-t border-frizalia-soft-pink p-4 text-xs text-frizalia-muted">
          {filtradas.length} de {solicitudes.length} solicitudes
        </p>
      </section>

      {/* Confirmación de acciones */}

      <ConfirmDialog
        open={confirmacion !== null}
        title={confirmacion?.titulo ?? ""}
        message={
          confirmacion && modal
            ? `Solicitud ${modal.solicitud.folio}. ${confirmacion.mensaje}`
            : ""
        }
        confirmText={confirmacion?.boton}
        confirmVariant={confirmacion?.variante}
        cancelText="Volver"
        loading={procesando}
        error={errorModal}
        onConfirm={confirmarAccion}
        onCancel={cerrar}
      />

      {/* Detalle de solicitud */}

      {modal?.tipo === "detalle" && (
        <SolicitudDetalleModal
          solicitud={modal.solicitud}
          cerrar={cerrar}
        />
      )}

      {/* Rechazo de solicitud */}

      {modal?.tipo === "rechazar" && (
        <SolicitudRechazoModal
          solicitud={modal.solicitud}
          ocupado={procesando}
          error={errorModal}
          cerrar={cerrar}
          confirmar={(motivo) =>
            void ejecutar(
              (t) =>
                rechazarSolicitud(
                  modal.solicitud.id_solicitud,
                  { motivo_rechazo: motivo },
                  t,
                ),
              true,
            )
          }
        />
      )}

      {/* Resolver cancelación */}

      {modal?.tipo === "cancelacion" && (
        <SolicitudCancelacionModal
          solicitud={modal.solicitud}
          ocupado={procesando}
          error={errorModal}
          cerrar={cerrar}
          confirmar={(aprobar) =>
            void ejecutar(
              (t) =>
                aprobar
                  ? aprobarCancelacion(
                      modal.solicitud.id_solicitud,
                      t,
                    )
                  : rechazarCancelacion(
                      modal.solicitud.id_solicitud,
                      t,
                    ),
              true,
            )
          }
        />
      )}

      {/* Cobro y entrega */}

      {modal?.tipo === "cobrar" && (
        <SolicitudCobroModal
          solicitud={modal.solicitud}
          cajaAbierta={cajaAbierta}
          ocupado={procesando}
          error={errorModal}
          cerrar={cerrar}
          confirmar={(monto) =>
            void ejecutar(
              async (t) => {
                const r = await cobrarSolicitud(
                  modal.solicitud.id_solicitud,
                  { monto_recibido: monto },
                  t,
                );

                return {
                  mensaje:
                    `${r.mensaje}. ` +
                    `Venta ${r.venta.folio}. ` +
                    `Total ${moneda(r.venta.total)}. ` +
                    `Cambio ${moneda(r.venta.cambio ?? 0)}.`,
                };
              },
              true,
              true,
            )
          }
        />
      )}
    </div>
  );
}