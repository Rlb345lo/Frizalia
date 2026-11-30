import { useState } from "react";
import type { SolicitudAdministrativa } from "../../types/solicitudes";
import ModalSolicitud from "./ModalSolicitud";
import { boton, campo, moneda, primario } from "./utilidades";
export default function SolicitudCobroModal({ solicitud: s, cajaAbierta, ocupado, error, cerrar, confirmar }: { solicitud: SolicitudAdministrativa; cajaAbierta: boolean; ocupado: boolean; error: string; cerrar: () => void; confirmar: (monto: number) => void }) {
  const [efectivo, setEfectivo] = useState("");
  const total = Math.round(Number(s.total) * 100);
  const recibido = Math.round(Number(efectivo) * 100);
  const valido = /^\d+(?:\.\d{1,2})?$/.test(efectivo) && Number.isSafeInteger(recibido) && Number.isSafeInteger(total) && total >= 0 && recibido >= total && recibido <= 9999999999;
  return <ModalSolicitud titulo={`Cobrar ${s.folio ?? s.id_solicitud}`} ocupado={ocupado} cerrar={cerrar}><form className="space-y-4" onSubmit={e => {
    e.preventDefault();
    if (valido && cajaAbierta && !ocupado) confirmar(recibido / 100);
  }}><p className="text-sm text-frizalia-muted">Pago presencial · Solo efectivo</p><div className="divide-y divide-frizalia-soft-pink">{s.productos.map(p => <div key={p.id_detalle} className="flex justify-between py-2 text-sm"><span>{p.cantidad} × {p.nombre_producto}</span><strong>{moneda(p.subtotal)}</strong></div>)}</div><p className="text-2xl font-bold text-frizalia-text">Total: {moneda(s.total)}</p><label className="block text-sm">Efectivo recibido<input className={`${campo} mt-1`} inputMode="decimal" value={efectivo} onChange={e => setEfectivo(e.target.value)} disabled={ocupado} placeholder="0.00" required /></label><div className="flex flex-wrap gap-2"><button type="button" className={boton} disabled={ocupado} onClick={() => setEfectivo((total / 100).toFixed(2))}>Exacto</button>{[50, 100, 200, 500].filter(n => n * 100 >= total).map(n => <button type="button" className={boton} disabled={ocupado} key={n} onClick={() => setEfectivo(String(n))}>{moneda(n)}</button>)}</div><div className="rounded-xl bg-emerald-50 p-4">Cambio <strong className="block text-2xl text-emerald-800">{valido ? moneda((recibido - total) / 100) : "—"}</strong></div>{!cajaAbierta && <p className="text-red-700">Debes abrir una caja antes de cobrar.</p>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<button type="submit" className={`${primario} w-full`} disabled={!valido || !cajaAbierta || ocupado}>{ocupado ? "Procesando…" : "Cobrar y entregar"}</button></form></ModalSolicitud>;
}
