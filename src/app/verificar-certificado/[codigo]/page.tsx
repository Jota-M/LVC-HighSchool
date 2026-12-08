'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  CheckCircle2,
  XCircle,
  Award,
  Calendar,
  User,
  BookOpen,
  Building2,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import certificadoVacacionalService from '@/services/certificadoVacacionalService';

interface CertificadoVerificado {
  codigo_inscripcion: string;
  estudiante: string;
  curso_nombre: string;
  curso_codigo: string | null;
  periodo_nombre: string;
  periodo_tipo: string;
  fecha_inicio: string;
  fecha_fin: string;
  fecha_emision: string;
  institucion: string;
}

export default function VerificarCertificadoPage() {
  const params = useParams();
  const codigo = params?.codigo ? decodeURIComponent(params.codigo as string) : '';

  const [loading, setLoading] = useState(true);
  const [certificado, setCertificado] = useState<CertificadoVerificado | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!codigo) {
      setLoading(false);
      setError('Código de certificado no especificado.');
      return;
    }

    const fetchCertificado = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await certificadoVacacionalService.verificarCertificado(codigo);
        if (res.valido && res.data) {
          setCertificado(res.data);
        } else {
          setError(res.message || 'Certificado no encontrado o no válido.');
        }
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            'No se encontró ningún certificado válido con ese código.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCertificado();
  }, [codigo]);

  const formatFecha = (fecha?: string) => {
    if (!fecha) return 'N/D';
    try {
      return new Date(fecha).toLocaleDateString('es-BO', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return fecha;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 text-white shadow-lg mb-4">
            <Award className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Verificación de Certificado
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Cursos Vacacionales — Unidad Educativa Particular La Voz de Cristo
          </p>
        </div>

        {loading && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-3" />
            <p className="text-slate-600 dark:text-slate-300 font-medium">
              Verificando autenticidad del certificado...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border-2 border-red-200 dark:border-red-900/50 p-8 text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">
              Certificado No Válido o No Encontrado
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">{error}</p>
            {codigo && (
              <span className="inline-block px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300">
                Código consultado: {codigo}
              </span>
            )}
          </div>
        )}

        {!loading && certificado && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border-2 border-emerald-200 dark:border-emerald-900/50 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white flex items-center gap-4">
              <CheckCircle2 className="w-10 h-10 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider opacity-90">
                    Documento Auténtico
                  </span>
                </div>
                <h2 className="text-xl font-extrabold">
                  Certificado Verificado Oficialmente
                </h2>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Otorgado a
                  </p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {certificado.estudiante}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Curso Aprobado
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {certificado.curso_nombre}
                  </p>
                  {certificado.curso_codigo && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Código del curso: {certificado.curso_codigo}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Periodo y Fechas
                  </p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {certificado.periodo_nombre}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Del {formatFecha(certificado.fecha_inicio)} al {formatFecha(certificado.fecha_fin)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Institución Emisora
                  </p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {certificado.institucion}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Código:{' '}
                  <strong className="font-mono text-slate-800 dark:text-slate-200">
                    {certificado.codigo_inscripcion}
                  </strong>
                </span>
                <span>Aprobado el {formatFecha(certificado.fecha_emision)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
