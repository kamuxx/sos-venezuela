# Cédula Lookup Service — Consulta de cédula venezolana

## Propósito

Buscar datos de personas por su número de cédula usando APIs públicas venezolanas.

## Arquitectura

Patrón **multi-proveedor** con failover automático definido en `api-cedula.service.ts`.

```ts
interface CedulaProvider {
  name: string;
  enabled: boolean;
  execute(cedula: string, signal?: AbortSignal): Promise<PersonResult | null>;
}
```

### Proveedores

| Proveedor | URL | Estado |
|-----------|-----|--------|
| api.rfctr.com.ve | `https://api.rfctr.com.ve/persona/cedula/{numero}` | Primario |
| api.cedula.com.ve | `https://api.cedula.com.ve/api/v1/...` | Secundario |

### Función principal: `fetchPersonByCedula()`

```ts
async function fetchPersonByCedula(
  cedula: string,
  signal?: AbortSignal
): Promise<PersonResult | null>
```

- Parsea cédula completa (`V-12345678`, `E-87654321`) extrayendo letra y número
- Intenta con el primer proveedor habilitado
- Si falla, hace failover al siguiente proveedor
- Soporta `AbortSignal` para cancelación
- Cachea resultados en memoria (por sesión, se pierde al recargar)

### Resultado

```ts
interface PersonResult {
  cedula: string;      // Formato completo: V-12345678
  firstName: string;
  lastName: string;
}
```

## Funciones de control

| Función | Descripción |
|---------|-------------|
| `enableProvider(name)` | Habilita un proveedor por nombre |
| `disableProvider(name)` | Deshabilita un proveedor |
| `getProviders()` | Lista todos los proveedores con su estado |
| `isAnyProviderEnabled()` | Retorna si al menos uno está activo |
| `parseCedula(raw)` | Extrae letra y número: `{ letter: "V", number: "12345678" }` |

## Reglas de negocio

- La cédula se normaliza antes de buscar (solo números)
- Si un proveedor falla, se deshabilita automáticamente por la sesión
- Si ningún proveedor está habilitado, retorna null
- El tiempo de espera (timeout) es de 5s por proveedor
- Los resultados no se persisten en localStorage (privacidad)
