import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { actualizarPerfil } from "../services/auth.service";

const campo = "mt-1 w-full rounded-xl border border-frizalia-soft-pink bg-frizalia-cream p-3";

export default function PerfilPage() {
  const { usuario, token, cerrarSesion, actualizarUsuario } = useAuth();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState(usuario?.nombre ?? "");
  const [correo, setCorreo] = useState(usuario?.correo ?? "");
  const [telefono, setTelefono] = useState(usuario?.telefono ?? "");
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [exito, setExito] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || ocupado) return;
    setError("");
    setExito("");
    if (nueva !== confirmacion) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setOcupado(true);
    try {
      const perfil = await actualizarPerfil(token, {
        nombre, correo, telefono, passwordActual: actual,
        ...(nueva ? { passwordNueva: nueva } : {}),
      });
      setActual("");
      setNueva("");
      setConfirmacion("");
      if (nueva) {
        cerrarSesion();
        navigate("/login", { replace: true });
        return;
      }
      actualizarUsuario(perfil);
      setNombre(perfil.nombre);
      setCorreo(perfil.correo);
      setTelefono(perfil.telefono ?? "");
      setExito("Perfil actualizado correctamente.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="max-w-2xl rounded-3xl border border-frizalia-soft-pink bg-white p-6">
    <h2 className="text-xl font-bold">Mi cuenta</h2>
    <p className="mb-5 text-sm text-frizalia-muted">Rol: {usuario?.rol}. Confirma tu contraseña para guardar cambios.</p>
    <form onSubmit={guardar}>
      <fieldset disabled={ocupado} className="space-y-4">
        <label className="block">
          Nombre
          <input className={campo} required maxLength={100} value={nombre} onChange={e => setNombre(e.target.value)} />
        </label>
        <label className="block">
          Correo
          <input className={campo} required type="email" maxLength={150} value={correo} onChange={e => setCorreo(e.target.value)} />
        </label>
        <label className="block">
          Teléfono
          <input className={campo} type="tel" maxLength={20} value={telefono} onChange={e => setTelefono(e.target.value)} />
        </label>
        <label className="block">
          Contraseña actual
          <input className={campo} required type="password" autoComplete="current-password" value={actual} onChange={e => setActual(e.target.value)} />
        </label>
        <label className="block">
          Nueva contraseña (opcional)
          <input className={campo} type="password" minLength={8} autoComplete="new-password" value={nueva} onChange={e => setNueva(e.target.value)} />
        </label>
        <label className="block">
          Confirmar nueva contraseña
          <input className={campo} type="password" autoComplete="new-password" value={confirmacion} onChange={e => setConfirmacion(e.target.value)} />
        </label>
        {exito && <p role="status" className="text-frizalia-success">{exito}</p>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className="rounded-xl bg-frizalia-yellow px-5 py-3 font-semibold" type="submit">{ocupado ? "Guardando..." : "Guardar cambios"}</button>
      </fieldset>
    </form>
    </section>
  );
}
