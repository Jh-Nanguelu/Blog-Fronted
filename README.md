# Blog-Fronted — Harib Portfolio, Tech Blog & Admin Console

Frontend web construido con **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **TipTap WYSIWYG** (con bloques de código resaltados) y **Recharts**, bajo la estética **Swiss Editorial & Frosted Glass** (Modo Claro / Modo Oscuro).

## Vistas incluidas

### Visitante
- `/` — Landing Page editorial de 2 columnas (perfil de **Harib de Jesús Nangüelú Gómez**, stack técnico, artículo destacado, feed reciente y proyectos).
- `/blog` y `/blog/:slug` — Buscador instantáneo, filtros por etiquetas, lectura editorial y bloques de código copiables.
- `/proyectos` — Fichas técnicas filtrables por tecnología con modal de detalle, GitHub y demo.
- `/carrera` — Currículum cronológico filtrable por Experiencia, Estudios, Certificaciones y Cursos.

### Administración (JWT)
- `/admin/login` — Acceso privado por URL directa.
- `/admin/metricas` — Dashboard de métricas reales (`metrics-navigation`) y estado en vivo de microservicios.
- `/admin/publicaciones`, `/admin/proyectos`, `/admin/carrera`, `/admin/configuracion` — Gestión CRUD completa con editor enriquecido TipTap y carga de imágenes.

## Despliegue en producción
- Sitio público: https://harib-blog.duckdns.org

## Ejecución en local

```bash
npm install
cp .env.example .env
# Configura VITE_API_URL apuntando a tu API CMS (por defecto http://localhost:8000)
npm run dev
```

Para compilar a producción:
```bash
npm run build
```
