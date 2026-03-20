## Backend y fuente de verdad

Este proyecto NO define un backend propio como fuente principal de negocio.

El backend es centralizado y ya existe como parte del motor de reservas de Vimex.

Este backend es la única fuente de verdad para:

- propietarios (owners)
- propiedades (properties)
- reservas (reservations)
- huéspedes (guests)
- disponibilidad
- estados de cuenta
- lógica de negocio

El admin debe funcionar como un cliente (frontend) que consume esta API.

---

## Reglas de integración con backend

Claude debe asumir que:

- todos los datos vienen del backend existente
- todas las mutaciones (create, update, delete) se hacen vía API
- no se debe duplicar lógica de negocio en frontend
- no se deben simular reglas críticas en el frontend
- el frontend solo valida UX, no reemplaza reglas del backend

---

## Responsabilidad del frontend

El frontend admin es responsable de:

- mostrar datos
- manejar estados de UI
- validar formularios a nivel de UX
- orquestar llamadas a la API
- manejar errores
- manejar loading states

NO es responsable de:

- lógica de disponibilidad real
- validación final de reservas
- reglas financieras
- consistencia de datos global

---

## Integración API

Toda comunicación debe hacerse mediante servicios desacoplados.

Ejemplo:

- services/api/owners.ts
- services/api/properties.ts
- services/api/reservations.ts

No hacer llamadas directas a fetch dentro de componentes.

Usar:
- TanStack Query para fetch y mutations
- capa de servicios para centralizar endpoints

---

## Suposiciones

Si algún endpoint no existe o no está documentado:

- no inventarlo arbitrariamente
- proponer una estructura razonable
- dejar claro que es una suposición
- permitir que se ajuste después





## Reglas de testing

El proyecto debe construirse con una estrategia de testing orientada a prevenir regresiones, errores de negocio y fallos de UX.

El objetivo de los tests no es inflar cobertura artificialmente, sino detectar:
- reglas de negocio rotas
- relaciones inválidas entre entidades
- bugs de calendario
- errores de permisos
- errores en formularios
- estados inconsistentes
- flujos críticos rotos

---

## Principio general

Cada feature nueva debe entregarse con tests útiles.

No se aceptan implementaciones importantes sin pruebas cuando afecten:
- owners
- properties
- reservations
- guests
- owner statements
- dashboard
- calendar
- auth o permisos

---

## Pirámide de testing esperada

Priorizar este orden:

1. unit tests para lógica de negocio
2. integration tests para flujos entre componentes y servicios
3. component tests para UI crítica
4. e2e tests solo para recorridos realmente importantes

No depender principalmente de e2e para cubrir lógica que puede probarse mejor en unit o integration.

---

## Qué sí debe probarse

### 1. Reglas de negocio
Probar siempre reglas como:
- un owner no puede quedar sin property
- una property debe pertenecer a un owner
- una reservation debe pertenecer a una property
- una reservation debe vincularse a un guest
- cancelled no bloquea calendario
- confirmed sí bloquea calendario
- un statement PDF debe asociarse a owner y periodo
- datos inválidos no deben persistirse

### 2. Formularios
Probar:
- validaciones de campos requeridos
- errores por formato inválido
- submit exitoso
- estados loading
- errores de API
- mensajes de error visibles
- deshabilitado de acciones cuando aplique

### 3. Calendario
Probar especialmente:
- los eventos se filtran por `propertyId`
- no hay contaminación entre propiedades
- estados no bloqueantes no bloquean fechas
- el rango de fechas se interpreta correctamente
- la query key incluye `propertyId`
- cambiar de propiedad no reutiliza eventos equivocados

### 4. Dashboard
Probar:
- KPI cards renderizan datos correctos
- Today Activity ordena por hora
- Alerts muestran severidad correcta
- estados vacíos se renderizan bien
- errores de carga se manejan correctamente

### 5. Permisos
Probar:
- usuarios sin permiso no pueden ejecutar acciones sensibles
- ocultar un botón no sustituye la validación de permisos
- rutas o acciones restringidas reaccionan correctamente

### 6. Estados de cuenta PDF
Probar:
- validación de archivo
- metadata obligatoria
- asociación correcta a owner
- errores de upload
- render correcto de estado vacío

---

## Qué NO hacer en tests

- no escribir tests frágiles acoplados a detalles internos irrelevantes
- no testear implementación en vez de comportamiento
- no usar snapshots masivos de pantallas completas sin valor real
- no duplicar el mismo test con variaciones mínimas inútiles
- no hacer mocks excesivos si ocultan errores reales
- no inflar cobertura con tests triviales

---

## Regla de calidad para tests

Cada test debe responder una de estas preguntas:
- ¿qué regla protege?
- ¿qué bug previene?
- ¿qué regresión detecta?
- ¿qué comportamiento crítico valida?

Si el test no responde a ninguna, probablemente no aporta suficiente valor.

---

## Casos obligatorios negativos

Claude debe incluir casos negativos cuando aplique, especialmente en:

### Owners
- no permitir crear owner sin property
- no permitir email inválido
- no permitir duplicado evidente por email

### Properties
- no permitir property sin owner
- no permitir datos críticos vacíos

### Reservations
- no permitir reserva sin guest
- no permitir reserva sin property
- no permitir fechas inválidas
- no permitir estados inconsistentes

### Calendar
- no bloquear fechas por reservas de otra propiedad
- no bloquear por estados cancelados o draft
- no reutilizar cache equivocada entre propiedades

### Statements
- no aceptar upload inválido
- no aceptar metadata incompleta

---

## Mocks y fixtures

Usar mocks tipados y realistas.

Los fixtures deben:
- parecer datos reales del negocio
- representar relaciones reales
- incluir casos borde

Crear fixtures reutilizables para:
- owner
- property
- reservation
- guest
- ownerStatement
- dashboard data
- calendar events

No hardcodear mocks dispersos dentro de múltiples tests sin reutilización.

---

## Convenciones de testing

- nombres de tests claros y orientados a comportamiento
- agrupar por módulo y comportamiento
- mantener tests pequeños
- un test debe validar una intención principal
- evitar setups gigantes y difíciles de leer

Ejemplo de naming:
- `should prevent creating an owner without an assigned property`
- `should only render calendar events for the selected property`
- `should not block dates for cancelled reservations`

---

## Cobertura prioritaria

La cobertura debe concentrarse en:
- dominio
- reglas
- validaciones
- integración entre módulos

No perseguir cobertura alta por número si no protege lo importante.

Más valioso:
- 12 tests muy buenos
que
- 80 tests superficiales

---

## Estrategia por módulo

### Owners
- create/edit validations
- property assignment requirement
- duplicate prevention
- detail rendering

### Properties
- owner relationship
- list/detail rendering
- status changes

### Reservations
- date logic
- guest relation
- status behavior
- integration with calendar

### Calendar
- isolation by property
- blocking rules
- rendering by date range
- state reset when switching property

### Dashboard
- KPI rendering
- today activity sorting
- alerts severity
- loading / empty / error states

### Owner Statements
- upload validations
- metadata requirements
- association to owner/property
- listing and detail behavior

---

## Regla para Claude

Cada vez que implementes una feature:
1. identifica la lógica crítica
2. propone qué debe probarse
3. implementa tests antes o junto con la feature
4. cubre al menos un caso feliz y un caso negativo
5. cubre edge cases si hay impacto de negocio

No entregues features críticas sin tests útiles.
---

## Principio clave

El backend centralizado define la lógica del negocio.

El admin es solo una capa de visualización y control.