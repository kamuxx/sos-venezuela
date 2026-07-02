import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("personas", "routes/personas.tsx"),
  route("personas/:id", "routes/persona-detail.tsx"),
  route("avistamiento/:id", "routes/sighting-detail.tsx"),
  route("hospitales", "routes/hospitales.tsx"),
  route("hospitales/:id", "routes/hospital-detail.tsx"),
  route("hospitales/:id/casos", "routes/hospital-casos.tsx"),
  route("hospitales/registro", "routes/hospital-registro.tsx"),

  // ─── Centros de Acopio (PR 1) ───
  route("centros-de-acopio", "routes/centros-de-acopio.tsx"),

  // ─── Centros de Acopio (PR 2) ───
  route("centros-de-acopio/:uuid", "routes/centro-detail.tsx"),
  route("centros-de-acopio/:uuid/donar", "routes/centro-donar.tsx"),
] satisfies RouteConfig;
