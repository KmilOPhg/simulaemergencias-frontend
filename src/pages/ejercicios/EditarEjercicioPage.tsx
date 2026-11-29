import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Search } from "lucide-react";
import { toast } from "sonner";
import { ConsultaShell } from "../../components/consulta/ConsultaShell";
import { PageHeader } from "../../components/consulta/PageHeader";
import { Cargando } from "../../components/consulta/Cargando";
import { EstadoError } from "../../components/consulta/EstadoError";
import { EstadoVacio } from "../../components/consulta/EstadoVacio";
import { EjerciciosService } from "../../services/ejercicios.service";
import { extractErrorMessage } from "../../utils/extractErrorMessage";
import { FormularioEjercicio, type ValoresEjercicio } from "./FormularioEjercicio";

export const EditarEjercicioPage: React.FC = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [valores, setValores] = useState<ValoresEjercicio | null>(null);
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [noEncontrado, setNoEncontrado] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      const ejercicioId = Number(id);
      if (!Number.isInteger(ejercicioId) || ejercicioId < 1) {
        setNoEncontrado(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const ejercicio = await EjerciciosService.obtener(ejercicioId);
        setValores({
          nombre: ejercicio.nombre,
          fecha: ejercicio.fecha,
          tipoEscenario: ejercicio.tipoEscenario,
          horaInicio: ejercicio.horaInicio ?? "",
          lugar: ejercicio.lugar ?? "",
          descripcion: ejercicio.descripcion ?? "",
        });
      } catch (err) {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 404) setNoEncontrado(true);
        else setError(extractErrorMessage(err, "No se pudo cargar el ejercicio."));
      } finally {
        setLoading(false);
      }
    };
    void cargar();
  }, [id]);

  if (loading) {
    return (
      <ConsultaShell>
        <Cargando etiqueta="Cargando el ejercicio" />
      </ConsultaShell>
    );
  }

  if (error) {
    return (
      <ConsultaShell>
        <EstadoError description={error} onReintentar={() => window.location.reload()} />
      </ConsultaShell>
    );
  }

  if (noEncontrado || !valores) {
    return (
      <ConsultaShell>
        <EstadoVacio
          icon={<Search size={24} aria-hidden />}
          title="No encontramos este ejercicio"
          description="El identificador no coincide con los ejercicios registrados."
          action={
            <button
              type="button"
              onClick={() => navigate("/ejercicios")}
              className="inline-flex min-w-40 items-center justify-center rounded-full bg-slate-100 px-4 py-2.5 text-sm font-medium text-brand hover:bg-slate-200"
            >
              Volver al historial
            </button>
          }
        />
      </ConsultaShell>
    );
  }

  return (
    <ConsultaShell>
      <Link to={`/ejercicios/${id}`} className="mb-3 inline-flex items-center gap-1 text-sm text-brand hover:underline">
        <ChevronLeft size={16} aria-hidden />
        Detalle del ejercicio
      </Link>
      <PageHeader title="Editar ejercicio" description="Corrige los datos del ejercicio. Las verificaciones ya registradas se conservan." />
      <FormularioEjercicio
        key={id}
        inicial={valores}
        enviando={enviando}
        textoEnviar="Guardar cambios"
        textoEnviando="Guardando…"
        onSubmit={async (payload) => {
          setEnviando(true);
          try {
            await EjerciciosService.actualizar(Number(id), payload);
            toast.success("Ejercicio actualizado correctamente.");
            navigate(`/ejercicios/${id}`);
          } catch (err) {
            toast.error(extractErrorMessage(err, "No se pudo actualizar el ejercicio."));
          } finally {
            setEnviando(false);
          }
        }}
      />
    </ConsultaShell>
  );
};
