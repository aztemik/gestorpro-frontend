# Estructura del Frontend — GestorPro

Este documento describe la organización de carpetas y las convenciones del proyecto frontend (React + TypeScript + Vite + Tailwind). Está pensado para que una IA o un desarrollador nuevo entienda rápidamente dónde vive cada cosa y cómo se conecta con el backend (`qwerty-backend`, documentado en `backend/*.md`).

---

## Árbol de carpetas

```
src/
├── api/                        # Toda la comunicación HTTP con el backend (axios)
│   ├── client.ts                 # Instancia de axios: baseURL + interceptor que inyecta el JWT
│   ├── projects.ts                # getProjects, getProject, createProject, updateProject, deleteProject
│   ├── tags.ts                     # getTags
│   └── tasks.ts                     # getTasksByProject, createTask, updateTask, deleteTask
│
├── types/
│   └── index.ts                # Tipos e interfaces compartidos, espejo de "Modelos de Datos.md":
│                                #   Status, Priority (enums), User, Tag, Project, Task,
│                                #   CreateProjectPayload, TaskPayload
│
├── lib/
│   └── labels.ts                # Traducción de los enums Status/Priority a texto y clases Tailwind
│                                 # (evita duplicar esa lógica en cada vista)
│
├── components/ui/               # Átomos de UI genéricos, sin conocimiento del dominio
│   ├── Button.tsx                 # variantes: primary | secondary | ghost | danger
│   ├── Modal.tsx                   # modal base (header + overlay + cierre)
│   ├── ConfirmDialog.tsx            # diálogo de confirmación (usa Modal + Button)
│   └── TagPicker.tsx                 # chips de selección múltiple de etiquetas
│
├── layouts/
│   └── ProjectLayout.tsx        # Navbar (logo, avatar, logout) + valida el token + <Outlet/>
│
├── features/                    # Código organizado por dominio de negocio
│   ├── auth/
│   │   └── LoginView.tsx           # Formulario de login → POST /api/auth/login
│   │
│   └── projects/
│       ├── DashboardView.tsx        # Listado de proyectos (Home "/")
│       ├── ProjectCreateView.tsx     # Página de creación con vista previa en vivo
│       ├── ProjectDetailsView.tsx     # Tablero Kanban de un proyecto (editar/eliminar proyecto y tareas)
│       └── components/
│           ├── ProjectForm.tsx          # Formulario de proyecto, compartido entre Crear y Editar
│           ├── TaskFormModal.tsx          # Modal de tarea, compartido entre Crear y Editar
│           └── TaskCard.tsx                # Tarjeta de tarea del Kanban (acciones al hover)
│
├── router.tsx                  # Definición de rutas (React Router v6)
├── main.tsx                    # Entry point: monta <Router /> en #root
└── index.css                   # Estilos globales + Tailwind
```

---

## Convenciones

- **`api/`** es la única capa que importa `axios`/`client.ts`. Ninguna vista debe llamar a `axios` directamente; siempre pasa por una función de `api/*.ts` que ya sabe la ruta y el shape del payload.
- **`types/index.ts`** es la fuente de verdad de los enums `Status` y `Priority`. Sus valores (`'pending' | 'in-progress' | 'completed'` y `0 | 1 | 2 | 3`) deben coincidir siempre con `backend/Modelos de Datos.md`. Si el backend cambia un enum, este archivo se actualiza primero.
- **`lib/labels.ts`** centraliza cómo se muestran esos enums (texto en español + clases de color). Si se necesita una nueva traducción, va aquí, no repetida en cada componente.
- **`components/ui/`** no debe importar nada de `features/` ni conocer los tipos `Project`/`Task` — son piezas reutilizables (botones, modal, confirmación, selector de etiquetas).
- **`features/<dominio>/components/`** es donde viven los componentes que sí conocen el dominio (formularios, tarjetas) pero que se reutilizan entre varias vistas del mismo feature (ej. `ProjectForm` lo usan tanto `ProjectCreateView` como el modal de edición dentro de `ProjectDetailsView`).
- Formularios grandes (crear/editar) se construyen **una sola vez** y se reutilizan pasando `initialValues` — no se duplica el JSX entre "crear" y "editar".

---

## Rutas (`router.tsx`)

| Ruta | Vista | Notas |
| :--- | :--- | :--- |
| `/login` | `features/auth/LoginView` | Pública |
| `/` | `features/projects/DashboardView` | Dentro de `ProjectLayout` |
| `/projects/create` | `features/projects/ProjectCreateView` | Debe declararse **antes** que `:projectId` para que no la intercepte |
| `/projects/:projectId` | `features/projects/ProjectDetailsView` | Tablero Kanban |

---

## Flujo de autenticación

1. `LoginView` hace `POST /api/auth/login`, guarda el `token` en `localStorage` bajo la key `AUTH_TOKEN`.
2. `api/client.ts` intercepta cada request saliente y añade `Authorization: Bearer <token>` si existe.
3. `ProjectLayout` valida el token contra `GET /api/auth/check-status` al montar; si no hay token, redirige a `/login`.
4. El botón de logout (en `ProjectLayout`) borra `AUTH_TOKEN` y navega a `/login`.

---

## Backend de referencia

La API vive en `qwerty-backend/` (NestJS + PostgreSQL, puerto `3000`, prefijo global `/api`). Su documentación funcional está en la carpeta `backend/` de la raíz del repo (`Endpoints - Autenticacion.md`, `Endpoints - Proyectos.md`, `Endpoints - Tareas.md`, `Endpoints - Etiquetas.md`, `Endpoints - Archivos y Seed.md`, `Modelos de Datos.md`). Cualquier cambio de contrato en la API debe reflejarse primero ahí y luego en `src/types/index.ts` y `src/api/*.ts`.
