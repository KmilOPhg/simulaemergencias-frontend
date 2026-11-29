import api from "./api";
import type { ConsolidadoEjercicio, HistorialPaginado, ResultadosPorGrupo } from "../types/consolidado.types";
import type { FiltroEjercicios } from "../types/ejercicio.types";

export const ResultadosService = {
  consolidado: async (ejercicioId: number): Promise<ConsolidadoEjercicio> => {
    const { data } = await api.get(`/ejercicios/${ejercicioId}/consolidado`);
    return data.data;
  },

  historial: async (pagina = 1, limite = 20, filtros: FiltroEjercicios = {}): Promise<HistorialPaginado> => {
    const { data } = await api.get("/resultados/historial", {
      params: {
        page: pagina,
        limit: limite,
        ...(filtros.tipoEscenario ? { tipoEscenario: filtros.tipoEscenario } : {}),
        ...(filtros.fecha ? { fecha: filtros.fecha } : {}),
      },
    });
    return data.data;
  },

  porGrupo: async (grupoId?: number): Promise<ResultadosPorGrupo> => {
    const { data } = await api.get("/resultados/grupos", {
      params: grupoId ? { grupoId } : undefined,
    });
    return data.data;
  },
};
