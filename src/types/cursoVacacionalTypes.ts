// types/cursoVacacionalTypes.ts

// ============================================
// PAQUETE / REGLA DE TARIFA VACACIONAL
// ============================================
export type TipoReglaPaquete = 'paquete_fijo' | 'precio_unitario_desde';

export interface PaqueteVacacional {
  id: number;
  periodo_vacacional_id: number | null;
  periodo_nombre?: string;
  periodo_codigo?: string | null;
  nombre: string;
  tipo_regla: TipoReglaPaquete;
  cantidad_cursos: number;
  precio: number;
  descripcion?: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  total_inscripciones?: number;
}

export interface PaqueteVacacionalCreate {
  periodo_vacacional_id: number;
  nombre: string;
  tipo_regla?: TipoReglaPaquete;
  cantidad_cursos: number;
  precio: number;
  descripcion?: string;
  activo?: boolean;
}

export interface PaqueteVacacionalUpdate extends Partial<PaqueteVacacionalCreate> {}

export interface PaqueteVacacionalFilters {
  periodo_vacacional_id?: number;
  tipo_regla?: TipoReglaPaquete;
  search?: string;
  activo?: boolean;
}

export interface ReglaTarifaAplicada {
  id: number;
  nombre: string;
  tipo_regla: TipoReglaPaquete;
  cantidad_cursos: number;
  precio: number;
  descripcion: string | null;
}

export interface SiguienteNivelTarifa {
  id: number;
  nombre: string;
  tipo_regla: TipoReglaPaquete;
  cantidad_cursos: number;
  faltan_cursos: number;
  precio_objetivo: number;
  precio_unitario_objetivo: number;
}

export interface CotizacionVacacional {
  periodo_vacacional_id?: number | null;
  cursos_previos: number;
  cursos_nuevos: number;
  total_acumulado: number;
  precio_original: number;
  monto_final: number;
  precio_unitario_efectivo: number;
  ahorro: number;
  porcentaje_ahorro: number;
  regla_aplicada: ReglaTarifaAplicada | null;
  siguiente_nivel: SiguienteNivelTarifa | null;
  aplico_acumulativo: boolean;
}

export interface CotizacionVacacionalRequest {
  cursos: number[];
  periodo_vacacional_id?: number | null;
  ci?: string | null;
}

// ============================================
// PERIODO VACACIONAL
// ============================================
export interface PeriodoVacacional {
  id: number;
  nombre: string;
  codigo: string | null;
  tipo: 'verano' | 'invierno';
  anio: number;
  fecha_inicio: string;
  fecha_fin: string;
  fecha_inicio_inscripciones: string;
  fecha_fin_inscripciones: string;
  activo: boolean;
  permite_inscripciones: boolean;
  descripcion: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  
  total_cursos?: number;
  total_inscritos?: number;
  total_cupos?: number;
}

export interface PeriodoVacacionalCreate {
  nombre: string;
  codigo?: string;
  tipo: 'verano' | 'invierno';
  anio: number;
  fecha_inicio: string;
  fecha_fin: string;
  fecha_inicio_inscripciones: string;
  fecha_fin_inscripciones: string;
  activo?: boolean;
  permite_inscripciones?: boolean;
  descripcion?: string;
}

export interface PeriodoVacacionalUpdate extends Partial<PeriodoVacacionalCreate> {}

// ============================================
// CURSO VACACIONAL (CON FOTO)
// ============================================
export interface CursoVacacional {
  id: number;
  periodo_vacacional_id: number;
  materia_id: number | null;
  grado_id: number | null;
  nombre: string;
  codigo: string | null;
  descripcion: string | null;
  fecha_inicio: string;
  fecha_fin: string;
  dias_semana: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  cupos_totales: number;
  cupos_ocupados: number;
  cupos_disponibles: number;
  costo: number;
  aula: string | null;
  requisitos: string | null;
  activo: boolean;
  foto_url: string | null;
  foto_public_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  
  periodo_nombre?: string;
  periodo_tipo?: string;
  periodo_fecha_inicio?: string;
  periodo_fecha_fin?: string;
  grado_nombre?: string;
  materia_nombre?: string;
  total_inscripciones?: number;
}

export interface CursoVacacionalCreate {
  periodo_vacacional_id: number;
  materia_id?: number;
  grado_id?: number;
  nombre: string;
  codigo?: string;
  descripcion?: string;
  fecha_inicio: string;
  fecha_fin: string;
  dias_semana?: string;
  hora_inicio?: string;
  hora_fin?: string;
  cupos_totales: number;
  costo: number;
  aula?: string;
  requisitos?: string;
  activo?: boolean;
}

export interface CursoVacacionalUpdate extends Partial<Omit<CursoVacacionalCreate, 'periodo_vacacional_id'>> {}

export interface FormCursoVacacional extends CursoVacacionalCreate {
  foto?: File;
}

// ============================================
// INSCRIPCION VACACIONAL (CON PAQUETES + SIP QR)
// ============================================
export type MetodoPago = 'qr' | 'qr_estatico' | 'efectivo';

export type EstadoQRVacacional = 'generado' | 'pendiente' | 'pagado' | 'expirado' | 'cancelado';

export interface ConfigPagoVacacional {
  modo_pago: 'qr' | 'qr_estatico';
  qr_estatico_activo: boolean;
  sip_activo: boolean;
}

export type EstadoInscripcionVacacional = 
  | 'pendiente' 
  | 'pago_verificado' 
  | 'activo' 
  | 'completado' 
  | 'retirado' 
  | 'rechazado'
  | 'expirado';

export interface InscripcionVacacional {
  id: number;
  codigo_inscripcion: string;
  codigo_grupo: string | null;
  paquete_id: number | null;
  curso_vacacional_id: number;
  
  pago_id?: number | null;
  codigo_pago?: string | null;
  metodo_pago: MetodoPago | null;
  recibo_interno: string | null;
  observaciones_pago: string | null;

  nombres: string;
  apellido_paterno: string;
  apellido_materno: string | null;
  fecha_nacimiento: string;
  ci: string | null;
  genero: 'masculino' | 'femenino' | 'otro' | null;
  telefono: string | null;
  email: string | null;
  
  nombre_tutor: string;
  ci_tutor: string | null;
  telefono_tutor: string;
  parentesco_tutor: string | null;
  
  monto_pagado: number;
  fecha_pago: string | null;
  fecha_limite_pago?: string | null;
  pago_verificado: boolean;
  verificado_por: number | null;
  fecha_verificacion: string | null;

  qr_data?: string | null;
  qr_image_url?: string | null;
  qr_expiracion?: string | null;
  qr_estado?: EstadoQRVacacional | null;
  transaccion_id?: string | null;
  banco_origen?: string | null;
  numero_referencia?: string | null;
  comprobante_pago_url?: string | null;
  
  estado: EstadoInscripcionVacacional;
  observaciones: string | null;
  motivo_rechazo: string | null;
  
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  
  curso_nombre?: string;
  curso_codigo?: string;
  curso_costo?: number;
  curso_fecha_inicio?: string;
  curso_fecha_fin?: string;
  curso_dias_semana?: string;
  curso_hora_inicio?: string;
  curso_hora_fin?: string;
  periodo_nombre?: string;
  periodo_tipo?: string;
  paquete_nombre?: string;
  paquete_cantidad?: number;
  paquete_precio?: number;
  paquete_tipo_regla?: TipoReglaPaquete | null;
  verificado_por_username?: string;
}

export interface InscripcionVacacionalCreate {
  cursos: number[];
  paquete_id?: number;
  
  nombres: string;
  apellido_paterno: string;
  apellido_materno?: string;
  fecha_nacimiento: string;
  ci?: string;
  genero?: 'masculino' | 'femenino' | 'otro';
  telefono?: string;
  email?: string;
  
  nombre_tutor: string;
  ci_tutor?: string;
  telefono_tutor: string;
  parentesco_tutor?: string;
  
  monto_pagado?: number;
  metodo_pago?: MetodoPago;
  numero_comprobante?: string;
  comprobante?: File;
  observaciones?: string;
  observaciones_pago?: string;
}

export interface InscripcionVacacionalUpdate {
  nombres?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  fecha_nacimiento?: string;
  ci?: string;
  genero?: 'masculino' | 'femenino' | 'otro';
  telefono?: string;
  email?: string;
  nombre_tutor?: string;
  ci_tutor?: string;
  telefono_tutor?: string;
  parentesco_tutor?: string;
  observaciones?: string;
}

// ============================================
// FILTROS
// ============================================
export interface PeriodoVacacionalFilters {
  page?: number;
  limit?: number;
  search?: string;
  tipo?: 'verano' | 'invierno';
  anio?: number;
  activo?: boolean;
}

export interface CursoVacacionalFilters {
  page?: number;
  limit?: number;
  search?: string;
  periodo_vacacional_id?: number;
  grado_id?: number;
  activo?: boolean;
  con_cupos?: boolean;
}

export interface InscripcionVacacionalFilters {
  page?: number;
  limit?: number;
  search?: string;
  curso_vacacional_id?: number;
  periodo_vacacional_id?: number;
  estado?: EstadoInscripcionVacacional;
  pago_verificado?: boolean;
  codigo_grupo?: string; // NUEVO
}

// ============================================
// RESPUESTAS DE LISTADOS
// ============================================
export interface PeriodosResponse {
  periodos: PeriodoVacacional[];
  paginacion: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CursosResponse {
  cursos: CursoVacacional[];
  paginacion: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface InscripcionesResponse {
  inscripciones: InscripcionVacacional[];
  paginacion: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface QRVacacionalData {
  imagenQr: string;
  alias: string;
  qr_expiracion: string;
  bancoDestino?: string;
  cuentaDestino?: string;
  fechaVencimiento?: string;
}

export interface InscripcionGrupalResponse {
  codigo_grupo: string;
  codigo_pago?: string;
  recibo_interno?: string | null;
  metodo_pago: MetodoPago;
  monto_pagado: number;
  total_cursos: number;
  inscripciones: InscripcionVacacional[];
  cotizacion?: CotizacionVacacional;
  requiere_verificacion: boolean;
  qr?: QRVacacionalData | null;
  comprobante_pago_url?: string | null;
  numero_comprobante?: string | null;
}

export interface EstadoQRVacacionalResponse {
  estado: 'PENDIENTE' | 'PAGADO' | 'EXPIRADO' | 'CANCELADO';
  codigo_grupo: string;
  qr_expiracion: string | null;
  monto_pagado: number;
  inscripcion_id_principal: number;
  pago_verificado: boolean;
  numero_referencia?: string | null;
}

// ============================================
// ESTADISTICAS
// ============================================
export interface EstadisticasPeriodo {
  total_inscripciones: number;
  pendientes: number;
  verificadas: number;
  activas: number;
  completadas: number;
  retiradas: number;
  rechazadas?: number;
  expiradas?: number;
  pagos_verificados?: number;
  total_ingresos: string;
  total_estudiantes: number;
}

// ============================================
// FORMULARIOS
// ============================================
export interface FormInscripcionPublica extends InscripcionVacacionalCreate {}
export interface FormPeriodoVacacional extends PeriodoVacacionalCreate {}

// ============================================
// ACCIONES
// ============================================
export interface CambiarEstadoInscripcion {
  estado: EstadoInscripcionVacacional;
  motivo_rechazo?: string;
}