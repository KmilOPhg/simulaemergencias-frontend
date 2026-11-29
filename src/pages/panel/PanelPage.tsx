import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, Search } from "lucide-react";
import { ConsultaShell } from "../../components/consulta/ConsultaShell";
import { PageHeader } from "../../components/consulta/PageHeader";
import { Cargando } from "../../components/consulta/Cargando";
import { EstadoVacio } from "../../components/consulta/EstadoVacio";
import { EstadoError } from "../../components/consulta/EstadoError";
import { ConsolidadoGrupos } from "../../components/consulta/ConsolidadoGrupos";
import { EjerciciosService } from "../../services/ejercicios.service";
import { ResultadosService } from "../../services/resultados.service";
import { extractErrorMessage } from "../../utils/extractErrorMessage";
import { etiquetaEscenario } from "../../constants/escenarios.constants";
import { formatearFechaCorta } from "../../utils/formato";
import { useAuth } from "../../hooks/useAuth";
import { PERMISOS } from "../../constants/permisos.constants";
import type { Ejercicio } from "../../types/ejercicio.types";
import type { ConsolidadoEjercicio } from "../../types/consolidado.types";

const selectClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-brand";

export const PanelPage: React.FC = () => {
  const { tienePermiso } = useAuth();
  const puedeVerificar = tienePermiso(PERMISOS.VERIFICACIONES_REGISTRAR);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [ejercicioId, setEjercicioId] = useState("");
  const [panel, setPanel] = useState<ConsolidadoEjercicio | null>(null);
  const [loading, setLoading] = useState(true);
  const [cargandoPanel, setCargandoPanel] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const iniciar = async () => {
      setLoading(true);
      setError("");
      try {
        const lista = await EjerciciosService.listar(1, 100);
        setEjercicios(lista.datos);
        if (lista.datos[0]) setEjercicioId(String(lista.datos[0].id));
      } catch (err) {
        setError(extractErrorMessage(err, "No se pudieron cargar los ejercicios."));
      } finally {
        setLoading(false);
      }
    };
    void iniciar();
  }, []);

  useEffect(() => {
    if (!ejercicioId) {
      setPanel(null);
      return;
    }
    const cargar = async () => {
      setCargandoPanel(true);
      setError("");
      try {
        setPanel(await ResultadosService.consolidado(Number(ejercicioId)));
      } catch (err) {
        setPanel(null);
        setError(extractErrorMessage(err, "No se pudo cargar el panel del ejercicio."));
      } finally {
        setCargandoPanel(false);
      }
    };
    void cargar();
  }, [ejercicioId]);

  if (loading) {
    return (
      <ConsultaShell>
        <Cargando etiqueta="Cargando el panel" />
      </ConsultaShell>
    );
  }

  return (
    <ConsultaShell>
      <PageHeader
        kicker="Innovación"
        title="Panel del ejercicio"
        description="Mira, por grupo, cuántos registros están verificados y cuántos siguen pendientes. El panel organiza la información guardada y no reemplaza el protocolo del colegio."
        actions={
          panel && puedeVerificar ? (
            <Link
              to={`/resultados?ejercicioId=${panel.ejercicio.id}`}
              className="inline-flex items-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Registrar verificaciones
            </Link>
          ) : undefined
        }
      />

      {error && !panel ? (
        <EstadoError description={error} onReintentar={() => window.location.reload()} />
      ) : ejercicios.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <EstadoVacio
            icon={<LayoutDashboard size={24} aria-hidden />}
            title="Todavía no hay un ejercicio para mostrar"
            description="Cuando se registre un ejercicio y se seleccionen sus grupos, el panel mostrará el estado de las verificaciones."
          />
        </section>
      ) : (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white px-4 py-4 sm:px-5 mb-4 shadow-sm">
            <label htmlFor="ejercicio-panel" className="block text-[12px] text-slate-500">
              Ejercicio
            </label>
            <select
              id="ejercicio-panel"
              className={selectClass}
              value={ejercicioId}
              onChange={(e) => setEjercicioId(e.target.value)}
            >
              {ejercicios.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre} · {formatearFechaCorta(item.fecha)} · {etiquetaEscenario(item.tipoEscenario)}
                </option>
              ))}
            </select>
            {panel && (
              <p className="mt-3 text-sm text-slate-500">
                {etiquetaEscenario(panel.ejercicio.tipoEscenario)} · {formatearFechaCorta(panel.ejercicio.fecha)}
                {panel.ejercicio.lugar ? ` · ${panel.ejercicio.lugar}` : ""}
                {" · "}
                <Link to={`/ejercicios/${panel.ejercicio.id}`} className="font-medium text-brand hover:underline">
                  Ver el registro completo
                </Link>
              </p>
            )}
          </section>

          {cargandoPanel ? (
            <Cargando etiqueta="Calculando el estado del ejercicio" />
          ) : panel && panel.grupos.length === 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <EstadoVacio
                icon={<Search size={24} aria-hidden />}
                title="Este ejercicio no tiene grupos seleccionados"
                description="Selecciona los grupos que participan para ver verificados y pendientes."
                action={
                  puedeVerificar ? (
                    <Link
                      to={`/resultados?ejercicioId=${panel.ejercicio.id}`}
                      className="inline-flex items-center justify-center min-w-40 px-4 py-2.5 rounded-full bg-slate-100 text-brand font-medium text-sm hover:bg-slate-200"
                    >
                      Seleccionar grupos
                    </Link>
                  ) : undefined
                }
              />
            </section>
          ) : panel ? (
            <ConsolidadoGrupos grupos={panel.grupos} resumen={panel.resumen} nota={panel.nota} />
          ) : null}
        </>
      )}
    </ConsultaShell>
  );
};
