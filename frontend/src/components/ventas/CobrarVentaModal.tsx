import { useState } from "react";
import { moneda, centavos } from "./utilidades";
interface Props { total: number; procesando: boolean; error: string; cerrar: () => void; confirmar: (monto: number) => void }
export default function CobrarVentaModal({ total, procesando, error, cerrar, confirmar }: Props) {
  const [efectivo, setEfectivo] = useState("");
  const valido = /^\d+(\.\d{1,2})?$/.test(efectivo.trim()) && Number(efectivo) <= 99999999.99 && centavos(efectivo) >= total;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="titulo-cobro" className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"><h2 id="titulo-cobro" className="text-xl font-bold">Cobrar venta en efectivo</h2><div className="rounded-xl bg-frizalia-soft-pink p-4 text-frizalia-text">Total a cobrar <p className="text-3xl font-bold">{moneda(total / 100)}</p></div><form className="space-y-4" onSubmit={e => {
    e.preventDefault();
    if (valido && !procesando) confirmar(Number(efectivo));
  }}><label className="block text-sm font-semibold" htmlFor="efectivo">Efectivo recibido (MXN)</label><input id="efectivo" autoFocus inputMode="decimal" value={efectivo} disabled={procesando} onChange={e => setEfectivo(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3" placeholder="Ej. 100.00" /><button type="button" disabled={procesando} onClick={() => setEfectivo((total / 100).toFixed(2))} className="text-sm font-semibold text-frizalia-text">Importe exacto</button><p className="rounded-xl bg-slate-50 p-4 font-bold">Cambio: {valido ? moneda((centavos(efectivo) - total) / 100) : "—"}</p>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<div className="flex justify-end gap-2"><button type="button" disabled={procesando} onClick={cerrar} className="rounded-xl border px-4 py-3">Cancelar</button><button type="submit" disabled={!valido || procesando} className="rounded-xl bg-frizalia-yellow px-4 py-3 font-semibold text-frizalia-text disabled:opacity-40">{procesando ? "Registrando..." : "Confirmar venta"}</button></div></form></section></div>;
}
