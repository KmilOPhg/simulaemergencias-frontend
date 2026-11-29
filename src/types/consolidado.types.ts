import type { TipoEscenario } from "../constants/escenarios.constants";
import type { Ejercicio } from "./ejercicio.types";
import type { Grupo } from "./grupo.types";
import type { ListaPaginada } from "./paginacion.types";

export type ResumenConteo = {
  total: number;
  verificados: number;
  pendientes: number;
  porcentaje: number;
};

export type ConsolidadoGrupo = ResumenConteo & {
  grupo: Grupo;
};

export type ConsolidadoEjercicio = {
  ejercicio: {
    id: number;
    nombre: string;
    fecha: string;
    horaInicio: string | null;
    tipoEscenario: TipoEscenario;
    lugar: string | null;
  };
  resumen: ResumenConteo;
  nota: string;
  grupos: ConsolidadoGrupo[];
};

export type EjercicioHistorial = Ejercicio & {
  gruposSeleccionados: number;
  resumen: ResumenConteo;
};

export type HistorialPaginado = ListaPaginada<EjercicioHistorial>;

export type ResultadoGrupo = {
  grupo: Grupo;
  ejercicios: Array<{
    id: number;
    nombre: string;
    fecha: string;
    tipoEscenario: TipoEscenario;
  } & ResumenConteo>;
};

export type ResultadosPorGrupo = {
  nota: string;
  notaPendiente: string;
  grupos: ResultadoGrupo[];
};
