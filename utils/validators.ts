import { z } from "zod";

const isPublicHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
};

export const loginSchema = z.object({
  email: z.string().email("Ingresa un correo electrónico válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const registerSchema = z
  .object({
    nombre: z
      .string()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(80, "El nombre no puede superar los 80 caracteres"),
    email: z.string().email("Ingresa un correo electrónico válido"),
    carrera: z.string().max(100).optional(),
    universidad: z.string().max(120).optional(),
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres")
      .max(100),
    confirmPassword: z.string().min(1, "Confirma tu contraseña"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const forgotEmailSchema = z.object({
  email: z.string().email("Ingresa un correo electrónico válido"),
});

export const verifyCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .length(6, "El código de verificación debe tener 6 dígitos")
    .regex(/^\d{6}$/, "El código solo debe contener 6 dígitos numéricos"),
});

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "La nueva contraseña debe tener al menos 6 caracteres")
      .max(100),
    confirmPassword: z.string().min(1, "Confirma tu nueva contraseña"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const teacherSchema = z.object({
  nombre: z.string().min(2, "Nombre requerido (mín. 2 caracteres)").max(100),
  carrera: z.string().min(2, "Carrera requerida").max(100),
  nivel: z.string().min(2, "Nivel académico requerido").max(60),
  foto: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+/.test(val),
      "Ingresa una URL válida (http:// o https://) o déjalo vacío",
    )
    .optional(),
  universidadesText: z.string().optional(),
  cursosText: z.string().optional(),
  enlacesText: z.string().max(1200).superRefine((value, context) => {
    const links = value
      .split(/\r?\n/)
      .map((link) => link.trim())
      .filter(Boolean);

    if (links.length > 12) {
      context.addIssue({
        code: "custom",
        message: "Puedes añadir hasta 12 enlaces públicos",
      });
    }

    if (links.some((link) => !isPublicHttpUrl(link))) {
      context.addIssue({
        code: "custom",
        message: "Cada enlace debe comenzar con http:// o https://",
      });
    }
  }),
  biografia: z.string().max(600).optional(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Selecciona una calificación").max(5),
  curso: z.string().max(100).optional(),
  comentario: z
    .string()
    .min(10, "Escribe al menos 10 caracteres sobre tu experiencia")
    .max(1000, "Máximo 1000 caracteres"),
  recomendado: z.boolean(),
  puntual: z.boolean(),
  estricto: z.boolean(),
  motivador: z.boolean(),
});

export const profileSchema = z.object({
  nombre: z.string().min(2, "Mínimo 2 caracteres").max(80),
  carrera: z.string().max(100).optional(),
  universidad: z.string().max(120).optional(),
  bio: z.string().max(400).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Ingresa tu contraseña actual"),
    newPassword: z
      .string()
      .min(6, "La nueva contraseña debe tener al menos 6 caracteres")
      .max(100),
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });
