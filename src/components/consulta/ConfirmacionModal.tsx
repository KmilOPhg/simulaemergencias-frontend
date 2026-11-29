import React, { useId } from "react";
import { createPortal } from "react-dom";

type Props = {
  abierto: boolean;
  titulo: string;
  descripcion: string;
  confirmar: string;
  cargando?: boolean;
  peligro?: boolean;
  onConfirmar: () => void;
  onCerrar: () => void;
};

export const ConfirmacionModal: React.FC<Props> = ({
  abierto,
  titulo,
  descripcion,
  confirmar,
  cargando = false,
  peligro = false,
  onConfirmar,
  onCerrar,
}) => {
  const tituloId = useId();
  if (!abierto) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id={tituloId} className="text-[15px] font-bold text-slate-900">
          {titulo}
        </h3>
        <p className="mt-2 text-sm text-slate-600">{descripcion}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCerrar}
            disabled={cargando}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={cargando}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:bg-slate-400 ${
              peligro ? "bg-red-600 hover:bg-red-700" : "bg-brand hover:bg-brand-dark"
            }`}
          >
            {cargando ? "Guardando…" : confirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
