import {
  CursoVacacional,
  PaqueteVacacional,
  CotizacionVacacional,
  ReglaTarifaAplicada,
  SiguienteNivelTarifa,
} from '@/types/cursoVacacionalTypes';

function normalizarDias(diasSemana: string | null | undefined): string[] {
  if (!diasSemana) return [];
  return diasSemana
    .split(',')
    .map((d) =>
      d
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    )
    .filter(Boolean);
}

/**
 * Verifica si dos cursos vacacionales tienen cruce de días y horario.
 * Retorna los días en común si existe solapamiento, o null si no hay conflicto.
 */
export function verificarCruceHorarioCursos(
  cursoA: CursoVacacional,
  cursoB: CursoVacacional
): { diasComunes: string[] } | null {
  const diasA = normalizarDias(cursoA.dias_semana);
  const diasB = normalizarDias(cursoB.dias_semana);

  if (diasA.length === 0 || diasB.length === 0) return null;

  const diasComunes = diasA.filter((d) => diasB.includes(d));
  if (diasComunes.length === 0) return null;

  if (cursoA.fecha_inicio && cursoA.fecha_fin && cursoB.fecha_inicio && cursoB.fecha_fin) {
    const iniA = new Date(cursoA.fecha_inicio);
    const finA = new Date(cursoA.fecha_fin);
    const iniB = new Date(cursoB.fecha_inicio);
    const finB = new Date(cursoB.fecha_fin);
    if (finA < iniB || finB < iniA) return null;
  }

  const inicioA = cursoA.hora_inicio?.slice(0, 5);
  const finA = cursoA.hora_fin?.slice(0, 5);
  const inicioB = cursoB.hora_inicio?.slice(0, 5);
  const finB = cursoB.hora_fin?.slice(0, 5);

  if (!inicioA || !finA || !inicioB || !finB) return null;

  if (inicioA < finB && finA > inicioB) {
    return { diasComunes };
  }

  return null;
}

/**
 * Replica el motor de cotización del backend para feedback instantáneo (0ms) en UI.
 */
export function calcularCotizacionLocal({
  cursosSeleccionados,
  reglas,
  cursosPrevios = 0,
}: {
  cursosSeleccionados: CursoVacacional[];
  reglas: PaqueteVacacional[];
  cursosPrevios?: number;
}): CotizacionVacacional {
  const cursosNuevos = cursosSeleccionados.length;
  const previos = Math.max(0, Math.floor(Number(cursosPrevios) || 0));
  const totalAcumulado = previos + cursosNuevos;
  const precioOriginal = Number(
    cursosSeleccionados.reduce((acc, c) => acc + Number(c.costo || 0), 0).toFixed(2)
  );

  // 1. Reglas 'precio_unitario_desde'
  let candidataVolumen: { regla: PaqueteVacacional; monto: number } | null = null;
  if (cursosNuevos > 0) {
    const reglasVolumen = reglas
      .filter(
        (r) =>
          r.activo !== false &&
          r.tipo_regla === 'precio_unitario_desde' &&
          totalAcumulado >= Number(r.cantidad_cursos)
      )
      .map((r) => ({
        regla: r,
        monto: Number((Number(r.precio) * cursosNuevos).toFixed(2)),
      }))
      .filter((item) => item.monto <= precioOriginal)
      .sort((a, b) => {
        if (a.monto !== b.monto) return a.monto - b.monto;
        return Number(b.regla.cantidad_cursos) - Number(a.regla.cantidad_cursos);
      });

    if (reglasVolumen.length > 0) {
      candidataVolumen = reglasVolumen[0];
    }
  }

  // 2. Reglas 'paquete_fijo'
  let candidataPaqueteFijo: { regla: PaqueteVacacional; monto: number } | null = null;
  if (cursosNuevos > 0) {
    const reglasFijas = reglas
      .filter(
        (r) =>
          r.activo !== false &&
          (!r.tipo_regla || r.tipo_regla === 'paquete_fijo') &&
          Number(r.cantidad_cursos) === cursosNuevos
      )
      .map((r) => ({
        regla: r,
        monto: Number(Number(r.precio).toFixed(2)),
      }))
      .sort((a, b) => a.monto - b.monto);

    if (reglasFijas.length > 0) {
      candidataPaqueteFijo = reglasFijas[0];
    }
  }

  // 3. Elegir mejor tarifa
  let elegida: { regla: PaqueteVacacional; monto: number } | null = null;
  if (candidataVolumen && candidataPaqueteFijo) {
    elegida =
      candidataVolumen.monto <= candidataPaqueteFijo.monto
        ? candidataVolumen
        : candidataPaqueteFijo;
  } else {
    elegida = candidataVolumen || candidataPaqueteFijo;
  }

  const montoFinal = elegida ? elegida.monto : precioOriginal;
  const reglaAplicada: ReglaTarifaAplicada | null = elegida
    ? {
        id: elegida.regla.id,
        nombre: elegida.regla.nombre,
        tipo_regla: elegida.regla.tipo_regla || 'paquete_fijo',
        cantidad_cursos: Number(elegida.regla.cantidad_cursos),
        precio: Number(elegida.regla.precio),
        descripcion: elegida.regla.descripcion || null,
      }
    : null;

  const ahorro = Number(Math.max(0, precioOriginal - montoFinal).toFixed(2));
  const porcentaje_ahorro =
    precioOriginal > 0 ? Math.round((ahorro / precioOriginal) * 100) : 0;
  const precio_unitario_efectivo =
    cursosNuevos > 0 ? Number((montoFinal / cursosNuevos).toFixed(2)) : 0;
  const aplico_acumulativo = Boolean(
    reglaAplicada &&
      reglaAplicada.tipo_regla === 'precio_unitario_desde' &&
      previos > 0 &&
      cursosNuevos < reglaAplicada.cantidad_cursos
  );

  // 4. Siguiente nivel de descuento
  const candidatosSiguiente: SiguienteNivelTarifa[] = [];

  for (const r of reglas) {
    if (r.activo === false) continue;
    const cantidad = Number(r.cantidad_cursos);
    const precio = Number(r.precio);

    if (r.tipo_regla === 'precio_unitario_desde' && cantidad > totalAcumulado) {
      if (cursosNuevos === 0 || precio < precio_unitario_efectivo) {
        candidatosSiguiente.push({
          id: r.id,
          nombre: r.nombre,
          tipo_regla: 'precio_unitario_desde',
          cantidad_cursos: cantidad,
          faltan_cursos: cantidad - totalAcumulado,
          precio_objetivo: precio,
          precio_unitario_objetivo: precio,
        });
      }
    }
  }

  for (const r of reglas) {
    if (r.activo === false) continue;
    if (r.tipo_regla && r.tipo_regla !== 'paquete_fijo') continue;
    const cantidad = Number(r.cantidad_cursos);
    const precio = Number(r.precio);
    if (cantidad <= cursosNuevos) continue;

    const unitarioPaquete = cantidad > 0 ? precio / cantidad : precio;
    const yaSuperadoPorVolumen =
      reglaAplicada?.tipo_regla === 'precio_unitario_desde' &&
      reglaAplicada.precio <= unitarioPaquete;

    if (!yaSuperadoPorVolumen) {
      candidatosSiguiente.push({
        id: r.id,
        nombre: r.nombre,
        tipo_regla: 'paquete_fijo',
        cantidad_cursos: cantidad,
        faltan_cursos: cantidad - cursosNuevos,
        precio_objetivo: precio,
        precio_unitario_objetivo: Number(unitarioPaquete.toFixed(2)),
      });
    }
  }

  candidatosSiguiente.sort((a, b) => {
    if (a.faltan_cursos !== b.faltan_cursos) return a.faltan_cursos - b.faltan_cursos;
    return a.precio_unitario_objetivo - b.precio_unitario_objetivo;
  });

  return {
    cursos_previos: previos,
    cursos_nuevos: cursosNuevos,
    total_acumulado: totalAcumulado,
    precio_original: precioOriginal,
    monto_final: montoFinal,
    precio_unitario_efectivo,
    ahorro,
    porcentaje_ahorro,
    regla_aplicada: reglaAplicada,
    siguiente_nivel: candidatosSiguiente[0] || null,
    aplico_acumulativo,
  };
}
