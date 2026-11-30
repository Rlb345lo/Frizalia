import { Link, useLocation } from "react-router";
import { CalendarDays, UserRound } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const titulos: Record<string, string> = {
  "/dashboard": "Dashboard", "/inventario": "Inventario", "/ventas": "Ventas",
  "/caja": "Caja", "/solicitudes": "Solicitudes", "/reportes": "Reportes", "/perfil": "Mi perfil",
};

export default function Header() {
  const { pathname } = useLocation();
  const { usuario } = useAuth();
  const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "America/Cancun" }).format(new Date());
  return <header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-frizalia-soft-pink bg-white px-6 py-4">
    <div><h1 className="text-2xl font-bold text-frizalia-text">{titulos[pathname] ?? "Frizalia"}</h1><p className="text-sm text-frizalia-muted">Sistema administrativo de Frizalia</p></div>
    <div className="flex items-center gap-4">
      <span className="hidden items-center gap-2 text-sm text-frizalia-muted xl:flex"><CalendarDays size={19} />{fecha}</span>
      <Link to="/perfil" className="flex items-center gap-3 text-sm font-semibold text-frizalia-text" aria-label="Mi perfil"><UserRound size={22} />{usuario?.nombre ?? "Usuario"}</Link>
    </div>
  </header>;
}
