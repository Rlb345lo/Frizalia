import type { EstadoSolicitud } from "../../types/solicitudes";
import { boton, campo, etiquetas } from "./utilidades";
export type FiltroEstado = "TODOS" | EstadoSolicitud;
interface Props { busqueda: string; estado: FiltroEstado; cancelaciones: boolean; ocupado: boolean; cambiarBusqueda: (v: string) => void; cambiarEstado: (v: FiltroEstado) => void; cambiarCancelaciones: (v: boolean) => void; actualizar: () => void; }
export default function SolicitudesFiltros(p: Props) {
  return <div className="flex flex-wrap items-center gap-3 p-4"><input aria-label="Buscar solicitudes" placeholder="Buscar folio, cliente o producto..." className={`${campo} flex-1 min-w-48`} value={p.busqueda} onChange={e => p.cambiarBusqueda(e.target.value)} /><select aria-label="Filtrar estado" className="rounded-lg border border-frizalia-pink px-3 py-2 text-sm" value={p.estado} onChange={e => p.cambiarEstado(e.target.value as FiltroEstado)}><option value="TODOS">Todos los estados</option>{Object.entries(etiquetas).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.cancelaciones} onChange={e => p.cambiarCancelaciones(e.target.checked)} />Cancelaciones pendientes</label><button className={boton} disabled={p.ocupado} onClick={p.actualizar}>Actualizar</button></div>;
}
