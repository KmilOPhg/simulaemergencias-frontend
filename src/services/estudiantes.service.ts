import api from "./api";
import { normalizarCodigoUnico } from "../utils/codigo.utils";
import type { Estudiante, EstudianteUpdate, EstudiantesDeGrupo, EstudiantesPaginados } from "../types/estudiante.types";

export const EstudiantesService = {
  listar: async (pagina = 1, limite = 20, grupoId?: number): Promise<EstudiantesPaginados> => {
    const { data } = await api.get("/estudiantes", {
      params: { page: pagina, limit: limite, ...(grupoId ? { grupoId } : {}) },
    });
    return data.data;
  },

  listarPorGrupo: async (grupoId: number, pagina = 1, limite = 100): Promise<EstudiantesDeGrupo> => {
    const { data } = await api.get(`/grupos/${grupoId}/estudiantes`, {
      params: { page: pagina, limit: limite },
    });
    return data.data;
  },

  buscarPorCodigo: async (codigo: string): Promise<Estudiante> => {
    const { data } = await api.get(`/estudiantes/codigo/${encodeURIComponent(normalizarCodigoUnico(codigo))}`);
    return data.data;
  },

  actualizar: async (id: number, payload: EstudianteUpdate): Promise<Estudiante> => {
    const { data } = await api.patch(`/estudiantes/${id}`, payload);
    return data.data;
  },

  eliminar: async (id: number): Promise<void> => {
    await api.delete(`/estudiantes/${id}`);
  },
};
