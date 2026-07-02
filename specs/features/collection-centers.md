# Colection Centers — Centros de acopio y donaciones

## Propósito

Publicar y gestionar centros de acopio con sus necesidades, permitiendo a los donantes contactar y coordinar entregas.

## Datos

Centros desde `app/data/centros-de-acopio.json`. Incluyen metadatos completos:
- Nombre, organización responsable, estado, municipio, dirección
- Coordenadas (lat/lng) para mapa
- Contacto: teléfono, email, horario
- Status: `urgent`, `active`, `closed`
- Items necesarios con prioridad (1-5)

## Rutas

| Ruta | Componente | Descripción |
|------|-----------|-------------|
| `/centros-de-acopio` | `routes/centros-de-acopio.tsx` | Listado con filtros |
| `/centros-de-acopio/:uuid` | `routes/centro-detail.tsx` | Detalle + mapa + CTA donar |
| `/centros-de-acopio/:uuid/donar` | `routes/centro-donar.tsx` | Formulario de donación |

## Features

### Listado con filtros

`centros-de-acopio.tsx`:
- Filtro por estado (dropdown)
- Filtro por status (urgente, activo, cerrado)
- Badge de status con color (rojo=urgente, verde=activo, gris=cerrado)
- Visor de items necesitados con barra de prioridad

### Detalle de centro

`centro-detail.tsx`:
- Header con nombre, organización, badge de status
- Mapa OSM con marcador
- Horario, teléfono, email
- Items necesarios ordenados por prioridad
- Botón "Donar" que redirige a `/centros-de-acopio/:uuid/donar`

### Donación multi-tipo

`centro-donar.tsx`:
- 4 tipos de donante con validación por regex:
  - **Persona natural**: nombre, apellido, cédula, teléfono, email
  - **Empresa**: RIF, razón social, persona de contacto, teléfono
  - **ONG/Fundación**: RIF, nombre, registro, persona de contacto
  - **Grupo organizado**: nombre del grupo, líder, cantidad miembros, zona
- Items a donar desde la lista del centro
- Instrucciones de entrega según tipo de donante
- Validación por regex de: cédula (V/E), RIF (J/V/E/G), teléfono (0412-XXXXXXX)

## Reglas de negocio

- Los centros son datos estáticos (sin escritura desde UI actualmente)
- La donación es un lead: se guarda en localStorage y el centro contacta al donante
- Items con prioridad 1 (crítica) se destacan visualmente
- Centros con status `closed` muestran advertencia y bloquean donación
