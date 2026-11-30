import { timingSafeEqual, createHash } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

import {
  buscarUsuarioPorCorreo,
  buscarUsuarioPorId,
  crearCliente,
  crearAdministrador,
  actualizarCuenta,
} from "../repositories/auth.repository.js";

import { usuarioPublico } from "../types/auth.js";

import type {
  RegistroUsuario,
  LoginUsuario,
  Usuario,
} from "../types/auth.js";

export class ErrorAuth extends Error {
  constructor(
    public estado: number,
    mensaje: string
  ) {
    super(mensaje);
    this.name = "ErrorAuth";
  }
}

function obtenerSecreto(): string {
  const secreto = process.env.JWT_SECRET;

  if (!secreto || secreto.length < 32) {
    throw new Error(
      "JWT_SECRET no está configurado correctamente"
    );
  }

  return secreto;
}

function generarToken(usuario: Usuario): string {
  const expiracion = (
    process.env.JWT_EXPIRES_IN || "2h"
  ) as SignOptions["expiresIn"];

  return jwt.sign(
    {
      id_usuario: usuario.id_usuario,
    },
    obtenerSecreto(),
    {
      expiresIn: expiracion,
    }
  );
}

async function registrarUsuario(
  datos: RegistroUsuario,
  rol: "CLIENTE" | "ADMINISTRADOR"
) {
  if (!datos || typeof datos !== "object") {
    throw new ErrorAuth(400, "Datos de registro inválidos");
  }
  const { nombre, correo, password, telefono } = datos;

  // Validar campos obligatorios
  if (
    typeof nombre !== "string" ||
    typeof correo !== "string" ||
    typeof password !== "string"
  ) {
    throw new ErrorAuth(
      400,
      "Nombre, correo y contraseña son obligatorios"
    );
  }

  const nombreLimpio = nombre.trim();
  const correoLimpio = correo.trim().toLowerCase();

  // Validar nombre
  if (!nombreLimpio || nombreLimpio.length > 100) {
    throw new ErrorAuth(400, "Nombre no válido");
  }

  // Validar correo
  if (
    correoLimpio.length > 150 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)
  ) {
    throw new ErrorAuth(400, "Correo no válido");
  }

  // Validar contraseña
  if (
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new ErrorAuth(
      400,
      "La contraseña debe tener al menos 8 caracteres y no superar 72 bytes"
    );
  }

  // Validar teléfono opcional
  if (
    telefono != null &&
    (
      typeof telefono !== "string" ||
      telefono.length > 20
    )
  ) {
    throw new ErrorAuth(
      400,
      "Teléfono no válido"
    );
  }

  // Comprobar si el correo ya existe
  const existente = await buscarUsuarioPorCorreo(
    correoLimpio
  );

  if (existente) {
    throw new ErrorAuth(
      409,
      "El correo ya está registrado"
    );
  }

  // Proteger contraseña con bcrypt
  const passwordHash = await bcrypt.hash(
    password,
    12
  );

  let idUsuario: number;

  try {
    // Guardar cliente en MySQL
    const crear = rol === "ADMINISTRADOR" ? crearAdministrador : crearCliente;
    idUsuario = await crear(
      nombreLimpio,
      correoLimpio,
      passwordHash,
      telefono?.trim() || null
    );
  } catch (error) {
    // Controlar correos duplicados
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      throw new ErrorAuth(
        409,
        "El correo ya está registrado"
      );
    }

    throw error;
  }

  return {
    mensaje: "Cuenta registrada correctamente",
    usuario: {
      id_usuario: idUsuario,
      nombre: nombreLimpio,
      correo: correoLimpio,
      telefono: telefono?.trim() || null,
      rol,
    },
  };
}

export async function iniciarSesion(
  datos: LoginUsuario
) {
  if (
    typeof datos?.correo !== "string" ||
    typeof datos?.password !== "string"
  ) {
    throw new ErrorAuth(
      400,
      "Correo y contraseña son obligatorios"
    );
  }

  const correo = datos.correo.trim().toLowerCase();

  const usuario = await buscarUsuarioPorCorreo(
    correo
  );

  if (!usuario || usuario.activo !== 1) {
    throw new ErrorAuth(
      401,
      "Credenciales incorrectas"
    );
  }

  // Comparar contraseña con su hash
  const passwordCorrecta = await bcrypt.compare(
    datos.password,
    usuario.password_hash
  );

  if (!passwordCorrecta) {
    throw new ErrorAuth(
      401,
      "Credenciales incorrectas"
    );
  }

  return {
    mensaje: "Inicio de sesión correcto",
    token: generarToken(usuario),
    usuario: usuarioPublico(usuario),
  };
}

export async function obtenerPerfil(
  id: number
) {
  const usuario = await buscarUsuarioPorId(id);

  if (!usuario || usuario.activo !== 1) {
    throw new ErrorAuth(
      401,
      "Usuario no disponible"
    );
  }

  return usuarioPublico(usuario);
}

export async function registrarCliente(datos: RegistroUsuario) {
  return registrarUsuario(datos, "CLIENTE");
}

export async function registrarAdministrador(datos: RegistroUsuario & { claveRegistro?: unknown }) {
  const clave = process.env.ADMIN_REGISTRATION_KEY;
  if (!clave || clave.length < 32) {
    throw new ErrorAuth(503, "Registro administrativo no habilitado");
  }
  const recibida = datos?.claveRegistro;
  if (typeof recibida !== "string" || recibida.length > 256 ||
      !timingSafeEqual(createHash("sha256").update(recibida).digest(), createHash("sha256").update(clave).digest())) {
    throw new ErrorAuth(403, "Clave de autorización incorrecta");
  }
  return registrarUsuario(datos, "ADMINISTRADOR");
}

export async function actualizarPerfil(id: number, datos: unknown) {
  if (!datos || typeof datos !== "object") throw new ErrorAuth(400, "Datos inválidos");
  const { nombre, correo, telefono, passwordActual, passwordNueva } = datos as Record<string, unknown>;
  if (typeof nombre !== "string" || !nombre.trim() || nombre.trim().length > 100 ||
      typeof correo !== "string" || correo.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) ||
      (telefono != null && (typeof telefono !== "string" || telefono.trim().length > 20))) {
    throw new ErrorAuth(400, "Nombre, correo o teléfono inválidos");
  }
  if (typeof passwordActual !== "string" || !passwordActual || Buffer.byteLength(passwordActual, "utf8") > 72) {
    throw new ErrorAuth(400, "Introduce tu contraseña actual");
  }
  if (passwordNueva !== undefined && (typeof passwordNueva !== "string" || passwordNueva.length < 8 || Buffer.byteLength(passwordNueva, "utf8") > 72)) {
    throw new ErrorAuth(400, "La nueva contraseña debe tener al menos 8 caracteres y máximo 72 bytes");
  }
  const usuario = await buscarUsuarioPorId(id);
  if (!usuario || usuario.activo !== 1) throw new ErrorAuth(401, "Usuario no disponible");
  if (!(await bcrypt.compare(passwordActual, usuario.password_hash))) throw new ErrorAuth(403, "Contraseña actual incorrecta");
  const hash = typeof passwordNueva === "string" ? await bcrypt.hash(passwordNueva, 12) : usuario.password_hash;
  try {
    const actualizado = await actualizarCuenta(id, nombre.trim(), correo.trim().toLowerCase(), typeof telefono === "string" ? telefono.trim() || null : null, usuario.password_hash, hash);
    if (!actualizado) throw new ErrorAuth(409, "La cuenta cambió. Vuelve a iniciar sesión e inténtalo nuevamente");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ER_DUP_ENTRY") throw new ErrorAuth(409, "El correo ya está registrado");
    throw error;
  }
  return obtenerPerfil(id);
}
