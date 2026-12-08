import { CursoVacacional } from '@/types/cursoVacacionalTypes';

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
