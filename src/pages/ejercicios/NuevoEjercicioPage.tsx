import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { ConsultaShell } from "../../components/consulta/ConsultaShell";
import { PageHeader } from "../../components/consulta/PageHeader";
import { EjerciciosService } from "../../services/ejercicios.service";
import { extractErrorMessage } from "../../utils/extractErrorMessage";
import { FormularioEjercicio } from "./FormularioEjercicio";

const fechaHoy = (): string => {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
};

export const NuevoEjercicioPage: React.FC = () => {
  const navigate = useNavigate();
  const [enviando, setEnviando] = useState(false);

  return (
    <ConsultaShell>
      <Link to="/ejercicios" className="mb-3 inline-flex items-center gap-1 text-sm text-brand hover:underline">
        <ChevronLeft size={16} aria-hidden />
        Historial de ejercicios
      </Link>
      <PageHeader
        title="Registrar ejercicio"
        description="Identifica la actividad cuyos resultados se van a gestionar. Los escenarios permitidos son sismo, incendio e intruso."
      />
      <FormularioEjercicio
        inicial={{ nombre: "", fecha: fechaHoy(), tipoEscenario: "", horaInicio: "", lugar: "", descripcion: "" }}
        enviando={enviando}
        textoEnviar="Registrar ejercicio"
        textoEnviando="Guardando…"
        onSubmit={async (payload) => {
          setEnviando(true);
          try {
            const creado = await EjerciciosService.crear(payload);
            toast.success("Ejercicio de emergencia registrado correctamente.");
            navigate(`/resultados?ejercicioId=${creado.id}`);
          } catch (err) {
            toast.error(extractErrorMessage(err, "No se pudo registrar el ejercicio."));
          } finally {
            setEnviando(false);
          }
        }}
      />
    </ConsultaShell>
  );
};
