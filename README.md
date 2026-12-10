# Ideal Teacher — Frontend

Aplicación web responsiva construida con Next.js, React, TypeScript y Tailwind CSS. Consume la API del backend y presenta el catálogo y perfil de docentes, ranking filtrable, comparación, favoritos, ajustes de usuario y administración.

El comparador permite contrastar de dos a cuatro docentes. Los perfiles pueden reunir enlaces profesionales públicos; la búsqueda del directorio se aplaza brevemente y cancela peticiones obsoletas para evitar resultados fuera de orden. Las fotografías se muestran desde su URL original; se recomienda usar WebP o AVIF.

## Requisitos

- Node.js 22 y npm.
- API Ideal Teacher disponible (por defecto, `http://localhost:4000/api`).

## Instalación y desarrollo

```powershell
npm ci
Copy-Item .env.example .env.local
```

Configura `NEXT_PUBLIC_API_URL` en `.env.local` si la API no está en la dirección local predeterminada. Esta variable se incorpora al bundle durante la compilación, por lo que debe tener el valor público correcto al ejecutar `npm run build`.

```powershell
npm run dev
```

Abre `http://localhost:3000`.

## Verificación y producción

```powershell
npm run lint
npm run build
npm start
```

Rutas principales: `/`, `/home`, `/teachers`, `/teachers/[id]`, `/ranking`, `/compare`, `/favorites`, `/profile`, `/settings`, `/admin`, `/login`, `/register` y `/forgot-password`.

Para ejecutar el stack completo con Supabase, sigue las instrucciones del repositorio de infraestructura `ideal-teacher-infra`.
