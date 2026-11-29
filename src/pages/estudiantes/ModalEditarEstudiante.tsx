import React, { useId, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { toast } from "sonner";
import { EstudiantesService } from "../../services/estudiantes.service";
import { extractErrorMessage } from "../../utils/extractErrorMessage";
import type { Estudiante } from "../../types/estudiante.types";
import type { Grupo } from "../../types/grupo.types";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-brand";

type Props = {
  estudiante: Estudiante;
  grupos: Grupo[];
  onClose: () => void;
  onActualizado: (estudiante: Estudiante) => void;
};

export const ModalEditarEstudiante: React.FC<Props> = ({ estudiante, grupos, onClose, onActualizado }) => {
  const tituloId = useId();
  const [nombres, setNombres] = useState(estudiante.nombres);
  const [apellidos, setApellidos] = useState(estudiante.apellidos);
  const [grupoId, setGrupoId] = useState(String(estudiante.grupo.id));
  const [loading, setLoading] = useState(false);

  const guardar = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!nombres.trim() || !apellidos.trim() || !grupoId) {
      toast.error("Completa nombres, apellidos y grupo.");
      return;
    }
    setLoading(true);
    try {
      const actualizado = await EstudiantesService.actualizar(estudiante.id, {
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        grupoId: Number(grupoId),
      });
      toast.success("Estudiante actualizado correctamente.");
      onActualizado(actualizado);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, "No se pudo actualizar el estudiante."));
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 id={tituloId} className="text-[15px] font-bold text-slate-900">
            Editar estudiante
          </h3>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={guardar} className="space-y-4">
          <div>
            <p className="text-[12px] text-slate-500">Código único</p>
            <p className="mt-1 text-sm font-semibold text-brand-dark">{estudiante.codigoUnico}</p>
          </div>
          <div>
            <label htmlFor="nombres-estudiante" className="block text-sm font-medium text-slate-700">
              Nombres
            </label>
            <input id="nombres-estudiante" value={nombres} maxLength={120} onChange={(e) => setNombres(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="apellidos-estudiante" className="block text-sm font-medium text-slate-700">
              Apellidos
            </label>
            <input id="apellidos-estudiante" value={apellidos} maxLength={120} onChange={(e) => setApellidos(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="grupo-estudiante" className="block text-sm font-medium text-slate-700">
              Grupo
            </label>
            <select id="grupo-estudiante" value={grupoId} onChange={(e) => setGrupoId(e.target.value)} className={inputClass}>
              {grupos.map((grupo) => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.codigo} · {grupo.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:bg-slate-400"
            >
              {loading ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
