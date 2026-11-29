import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { ConsultaShell } from "../../components/consulta/ConsultaShell";
import { PageHeader } from "../../components/consulta/PageHeader";
import { Cargando } from "../../components/consulta/Cargando";
import { EstadoVacio } from "../../components/consulta/EstadoVacio";
import { EstadoError } from "../../components/consulta/EstadoError";
import { GruposService } from "../../services/grupos.service";
import { ResultadosService } from "../../services/resultados.service";
import { extractErrorMessage } from "../../utils/extractErrorMessage";
import { etiquetaEscenario } from "../../constants/escenarios.constants";
import { formatearFechaCorta } from "../../utils/formato";
import type { Grupo } from "../../types/grupo.types";
import type { ResultadoGrupo, ResultadosPorGrupo } from "../../types/consolidado.types";

const selectClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-brand";

export const ResultadosGrupoPage: React.FC = () => {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [grupoId, setGrupoId] = useState("");
  const [ejercicioId, setEjercicioId] = useState("");
  const [resultado, setResultado] = useState<ResultadosPorGrupo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const cargarGrupos = async () => {
      try {
        setGrupos(await GruposService.listar());
      } catch (err) {
        setError(extractErrorMessage(err, "No se pudieron cargar los grupos."));
      }
    };
    void cargarGrupos();
  }, []);

  useEffect(() => {
    const cargar = async () => {
      setLoading(true);
      setError("");
      try {
        setResultado(await ResultadosService.porGrupo(grupoId ? Number(grupoId) : undefined));
      } catch (err) {
        setResultado(null);
        setError(extractErrorMessage(err, "No se pudieron cargar los resultados por grupo."));
      } finally {
        setLoading(false);
      }
    };
    void cargar();
  }, [grupoId, intento]);

  const ejerciciosDisponibles = Array.from(
    new Map(
      (resultado?.grupos ?? [])
        .flatMap((item) => item.ejercicios)
        .map((ejercicio) => [ejercicio.id, ejercicio])
    ).values()
  ).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);

  const visibles: ResultadoGrupo[] = (resultado?.grupos ?? [])
    .map((item) => ({
      ...item,
      ejercicios: ejercicioId ? item.ejercicios.filter((ejercicio) => String(ejercicio.id) === ejercicioId) : item.ejercicios,
    }))
    .filter((item) => item.ejercicios.length > 0 || grupoId);

  return (
    <ConsultaShell>
      <PageHeader
        kicker="Seguimiento"
        title="Resultados por grupo"
        description="Compara el avance del registro entre grupos y ejercicios anteriores. Las cifras no definen una acción de refuerzo: esa lectura corresponde a la institución."
      />

      <section className="rounded-2xl border border-slate-200 bg-white px-4 py-4 sm:px-5 mb-4 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="filtro-grupo-resultado" className="block text-[12px] text-slate-500">
              Grupo
            </label>
            <select
              id="filtro-grupo-resultado"
              className={selectClass}
              value={grupoId}
              onChange={(e) => setGrupoId(e.target.value)}
            >
              <option value="">Todos los grupos</option>
              {grupos.map((grupo) => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.codigo} · {grupo.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filtro-ejercicio-resultado" className="block text-[12px] text-slate-500">
              Ejercicio
            </label>
            <select
              id="filtro-ejercicio-resultado"
              className={selectClass}
              value={ejercicioId}
              onChange={(e) => setEjercicioId(e.target.value)}
            >
              <option value="">Todos los ejercicios</option>
              {ejerciciosDisponibles.map((ejercicio) => (
                <option key={ejercicio.id} value={ejercicio.id}>
                  {ejercicio.nombre} · {formatearFechaCorta(ejercicio.fecha)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {loading ? (
        <Cargando etiqueta="Cargando resultados por grupo" />
      ) : error ? (
        <EstadoError description={error} onReintentar={() => setIntento((valor) => valor + 1)} />
      ) : visibles.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <EstadoVacio
            icon={<BarChart3 size={24} aria-hidden />}
            title="No hay resultados para esta consulta"
            description="Prueba con otro grupo o ejercicio. Los resultados aparecen cuando el grupo fue seleccionado en un ejercicio guardado."
          />
        </section>
      ) : (
        <div className="space-y-4">
          {resultado?.nota && (
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">{resultado.nota}</p>
          )}
          {visibles.map((item) => (
            <section key={item.grupo.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-brand-dark">
                  {item.grupo.codigo} · {item.grupo.nombre}
                </h2>
                <p className="text-[12px] text-slate-400">
                  {item.ejercicios.length === 1
                    ? "1 ejercicio con este grupo seleccionado"
                    : `${item.ejercicios.length} ejercicios con este grupo seleccionado`}
                </p>
              </div>
              {item.ejercicios.length === 0 ? (
                <p className="px-5 py-4 text-sm text-slate-500">Este grupo todavía no participa en un ejercicio guardado.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[36rem] text-left text-sm">
                    <caption className="sr-only">Resultados de {item.grupo.nombre}</caption>
                    <thead>
                      <tr className="text-[12px] font-medium text-slate-400 border-b border-slate-100">
                        <th scope="col" className="px-5 py-3 font-medium">Ejercicio</th>
                        <th scope="col" className="px-3 py-3 font-medium">Verificados</th>
                        <th scope="col" className="px-3 py-3 font-medium">Pendientes</th>
                        <th scope="col" className="px-3 py-3 font-medium">Total</th>
                        <th scope="col" className="px-5 py-3 font-medium text-right">Registro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {item.ejercicios.map((ejercicio) => (
                        <tr key={ejercicio.id} className="border-b border-slate-100">
                          <th scope="row" className="px-5 py-3 font-semibold text-brand-dark">
                            <Link to={`/ejercicios/${ejercicio.id}`} className="hover:underline">
                              {ejercicio.nombre}
                            </Link>
                            <span className="block text-[12px] font-normal text-slate-400">
                              {formatearFechaCorta(ejercicio.fecha)} · {etiquetaEscenario(ejercicio.tipoEscenario)}
                            </span>
                          </th>
                          <td className="px-3 py-3 text-slate-700">{ejercicio.verificados}</td>
                          <td className="px-3 py-3 text-slate-700">{ejercicio.pendientes}</td>
                          <td className="px-3 py-3 text-slate-700">{ejercicio.total}</td>
                          <td className="px-5 py-3 text-right text-slate-600">{ejercicio.porcentaje} %</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
          {resultado?.notaPendiente && (
            <p className="text-[12px] text-slate-400">{resultado.notaPendiente}</p>
          )}
        </div>
      )}
    </ConsultaShell>
  );
};
