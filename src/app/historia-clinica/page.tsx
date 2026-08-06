"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/components/AppShell";
import { RutaProtegida } from "@/components/RutaProtegida";
import { Modal } from "@/components/Modal";
import { useStore } from "@/useStore";
import { historiaClinicaStore } from "@/stores/historiaClinicaStore";
import {
  cargarAtenciones,
  iniciarAtencion,
  guardarAntecedentes,
  guardarConsulta,
  agregarProcedimiento,
  finalizarAtencion,
  pasoAnterior,
} from "@/actions/historiaClinicaActions";
import { admisionesStore } from "@/stores/admisionesStore";
import { cargarAdmisiones } from "@/actions/admisionesActions";
import { profesionalesStore } from "@/stores/profesionalesStore";
import { cargarProfesionales } from "@/actions/profesionalesActions";

const PASOS = ["Antecedentes", "Consulta", "Procedimientos"];

export default function HistoriaClinicaPage() {
  const atenciones = useStore(
    (l) => historiaClinicaStore.subscribe(l),
    () => historiaClinicaStore.getAtenciones()
  );
  const atencionActiva = useStore(
    (l) => historiaClinicaStore.subscribe(l),
    () => historiaClinicaStore.getAtencionActiva()
  );
  const paso = useStore(
    (l) => historiaClinicaStore.subscribe(l),
    () => historiaClinicaStore.getPaso()
  );

  useEffect(() => {
    cargarAtenciones();
    cargarAdmisiones();
    cargarProfesionales();
  }, []);

  return (
    <RutaProtegida>
      <AppShell>
        <h1>Historia clínica</h1>

        {!atencionActiva ? (
          <>
            <IniciarAtencionForm />
            <ListaAtenciones atenciones={atenciones} />
          </>
        ) : (
          <WizardAtencion atencionId={atencionActiva.id} paso={paso} paciente={atencionActiva.paciente} />
        )}
      </AppShell>
    </RutaProtegida>
  );
}

// ---------- Paso 0: iniciar una nueva atención ----------
function IniciarAtencionForm() {
  const admisiones = useStore(
    (l) => admisionesStore.subscribe(l),
    () => admisionesStore.getAdmisiones()
  );
  const profesionales = useStore(
    (l) => profesionalesStore.subscribe(l),
    () => profesionalesStore.getProfesionales()
  );

  const [paciente, setPaciente] = useState("");
  const [profesional, setProfesional] = useState("");
  const [modalPacienteAbierto, setModalPacienteAbierto] = useState(false);
  const [modalProfesionalAbierto, setModalProfesionalAbierto] = useState(false);

  async function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    if (!paciente || !profesional) return;
    await iniciarAtencion(paciente, profesional);
    setPaciente("");
    setProfesional("");
  }

  return (
    <>
      <form onSubmit={manejarSubmit} style={{ ...tarjetaEstilo, display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24, alignItems: "center" }}>
        <input placeholder="Paciente" value={paciente} readOnly style={{ ...campoEstilo, background: "#F3F4F6" }} />
        <button type="button" onClick={() => setModalPacienteAbierto(true)}>
          Buscar paciente
        </button>

        <input placeholder="Profesional" value={profesional} readOnly style={{ ...campoEstilo, background: "#F3F4F6" }} />
        <button type="button" onClick={() => setModalProfesionalAbierto(true)}>
          Buscar profesional
        </button>

        <button type="submit">Iniciar atención</button>
      </form>

      <Modal titulo="Buscar paciente (admitidos)" abierto={modalPacienteAbierto} onCerrar={() => setModalPacienteAbierto(false)}>
        {admisiones.length === 0 && <p>No hay pacientes admitidos. Regístralos primero en el módulo de Admisiones.</p>}
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {admisiones.map((a) => (
            <li
              key={a.id}
              style={itemModalEstilo}
              onClick={() => {
                setPaciente(a.paciente);
                setModalPacienteAbierto(false);
              }}
            >
              <strong>{a.paciente}</strong>
              <div style={{ fontSize: 12, color: "#6B7280" }}>
                Doc. {a.documento} · EAPB: {a.eapb} · Admitido: {a.fechaAdmision}
              </div>
            </li>
          ))}
        </ul>
      </Modal>

      <Modal titulo="Buscar profesional" abierto={modalProfesionalAbierto} onCerrar={() => setModalProfesionalAbierto(false)}>
        {profesionales.length === 0 && <p>No hay profesionales registrados. Regístralos primero en el módulo de Profesionales.</p>}
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {profesionales.map((p) => (
            <li
              key={p.id}
              style={itemModalEstilo}
              onClick={() => {
                setProfesional(p.nombre);
                setModalProfesionalAbierto(false);
              }}
            >
              <strong>{p.nombre}</strong>
              <div style={{ fontSize: 12, color: "#6B7280" }}>
                {p.especialidad} · Doc. {p.documento} · {p.registroMedico}
              </div>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}

// ---------- Wizard de 3 pasos (Ley de Miller: formulario largo dividido en pasos) ----------
function WizardAtencion({ atencionId, paso, paciente }: { atencionId: string; paso: 1 | 2 | 3; paciente: string }) {
  return (
    <div style={tarjetaEstilo}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>{paciente}</h2>
      </div>

      {/* Indicador de progreso */}
      <div style={{ display: "flex", gap: 8, margin: "16px 0" }}>
        {PASOS.map((nombre, i) => {
          const numero = i + 1;
          const activo = numero === paso;
          const completado = numero < paso;
          return (
            <div
              key={nombre}
              style={{
                flex: 1,
                textAlign: "center",
                padding: 8,
                borderRadius: 6,
                background: activo ? "#2563EB" : completado ? "#16A34A" : "#E5E7EB",
                color: activo || completado ? "white" : "#374151",
                fontSize: 13,
              }}
            >
              {numero}. {nombre}
            </div>
          );
        })}
      </div>

      {paso === 1 && <PasoAntecedentes atencionId={atencionId} />}
      {paso === 2 && <PasoConsulta atencionId={atencionId} />}
      {paso === 3 && <PasoProcedimientos atencionId={atencionId} />}
    </div>
  );
}

function PasoAntecedentes({ atencionId }: { atencionId: string }) {
  const [personales, setPersonales] = useState("");
  const [familiares, setFamiliares] = useState("");
  const [alergias, setAlergias] = useState("");

  async function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    await guardarAntecedentes(atencionId, { personales, familiares, alergias });
  }

  return (
    <form onSubmit={manejarSubmit}>
      <h3>Antecedentes</h3>
      <label style={etiquetaEstilo}>Antecedentes personales</label>
      <textarea value={personales} onChange={(e) => setPersonales(e.target.value)} style={areaEstilo} />
      <label style={etiquetaEstilo}>Antecedentes familiares</label>
      <textarea value={familiares} onChange={(e) => setFamiliares(e.target.value)} style={areaEstilo} />
      <label style={etiquetaEstilo}>Alergias</label>
      <textarea value={alergias} onChange={(e) => setAlergias(e.target.value)} style={areaEstilo} />
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
        <button type="submit">Siguiente</button>
      </div>
    </form>
  );
}

function PasoConsulta({ atencionId }: { atencionId: string }) {
  const [motivo, setMotivo] = useState("");
  const [enfermedadActual, setEnfermedadActual] = useState("");
  const [frecuenciaCardiaca, setFrecuenciaCardiaca] = useState("");
  const [tensionArterial, setTensionArterial] = useState("");
  const [temperatura, setTemperatura] = useState("");

  async function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    await guardarConsulta(atencionId, {
      motivo,
      enfermedadActual,
      frecuenciaCardiaca,
      tensionArterial,
      temperatura,
    });
  }

  return (
    <form onSubmit={manejarSubmit}>
      <h3>Consulta — motivo y evolución</h3>
      <label style={etiquetaEstilo}>Motivo de consulta</label>
      <input value={motivo} onChange={(e) => setMotivo(e.target.value)} style={campoAnchoEstilo} />
      <label style={etiquetaEstilo}>Enfermedad actual</label>
      <input value={enfermedadActual} onChange={(e) => setEnfermedadActual(e.target.value)} style={campoAnchoEstilo} />
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={etiquetaEstilo}>Frecuencia cardíaca</label>
          <input value={frecuenciaCardiaca} onChange={(e) => setFrecuenciaCardiaca(e.target.value)} style={campoAnchoEstilo} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={etiquetaEstilo}>Tensión arterial</label>
          <input value={tensionArterial} onChange={(e) => setTensionArterial(e.target.value)} style={campoAnchoEstilo} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={etiquetaEstilo}>Temperatura</label>
          <input value={temperatura} onChange={(e) => setTemperatura(e.target.value)} style={campoAnchoEstilo} />
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <button type="button" onClick={() => pasoAnterior()}>Atrás</button>
        <button type="submit">Siguiente</button>
      </div>
    </form>
  );
}

function PasoProcedimientos({ atencionId }: { atencionId: string }) {
  const atencion = useStore(
    (l) => historiaClinicaStore.subscribe(l),
    () => historiaClinicaStore.getAtencionActiva()
  );
  const [codigoCUPS, setCodigoCUPS] = useState("");
  const [descripcion, setDescripcion] = useState("");

  async function manejarAgregar(e: FormEvent) {
    e.preventDefault();
    if (!codigoCUPS || !descripcion) return;
    await agregarProcedimiento(atencionId, { codigoCUPS, descripcion });
    setCodigoCUPS("");
    setDescripcion("");
  }

  return (
    <div>
      <h3>Procedimientos</h3>
      <form onSubmit={manejarAgregar} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input placeholder="Código CUPS" value={codigoCUPS} onChange={(e) => setCodigoCUPS(e.target.value)} style={campoEstilo} />
        <input placeholder="Descripción" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} style={campoEstilo} />
        <button type="submit">Agregar</button>
      </form>

      <ul style={{ maxHeight: 220, overflowY: "auto", paddingLeft: 20, margin: 0 }}>
        {atencion?.procedimientos.map((p) => (
          <li key={p.id}>
            {p.codigoCUPS} — {p.descripcion}
          </li>
        ))}
      </ul>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <button type="button" onClick={() => pasoAnterior()}>Atrás</button>
        <button type="button" onClick={() => finalizarAtencion(atencionId)}>Finalizar atención</button>
      </div>
    </div>
  );
}

// ---------- Historial de atenciones ----------
function ListaAtenciones({ atenciones }: { atenciones: ReturnType<typeof historiaClinicaStore.getAtenciones> }) {
  return (
    <>
      <h2>Atenciones registradas</h2>
      <div style={contenedorTablaEstilo}>
        <table style={tablaEstilo}>
          <thead>
            <tr>
              <th style={celdaEstilo}>Paciente</th>
              <th style={celdaEstilo}>Profesional</th>
              <th style={celdaEstilo}>Fecha</th>
              <th style={celdaEstilo}>Estado</th>
              <th style={celdaEstilo}>Procedimientos</th>
            </tr>
          </thead>
          <tbody>
            {atenciones.map((a) => (
              <tr key={a.id}>
                <td style={celdaEstilo}>{a.paciente}</td>
                <td style={celdaEstilo}>{a.profesional}</td>
                <td style={celdaEstilo}>{a.fecha}</td>
                <td style={celdaEstilo}>
                  <span style={{ color: a.estado === "finalizada" ? "#16A34A" : "#F59E0B" }}>
                    {a.estado === "finalizada" ? "Finalizada" : "En curso"}
                  </span>
                </td>
                <td style={celdaEstilo}>{a.procedimientos.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const tarjetaEstilo: CSSProp = { background: "white", padding: 20, borderRadius: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" };
const campoEstilo: CSSProp = { padding: 8, border: "1px solid #D1D5DB", borderRadius: 6 };
const campoAnchoEstilo: CSSProp = { width: "100%", padding: 8, border: "1px solid #D1D5DB", borderRadius: 6, boxSizing: "border-box", marginBottom: 8 };
const areaEstilo: CSSProp = { width: "100%", padding: 8, border: "1px solid #D1D5DB", borderRadius: 6, boxSizing: "border-box", marginBottom: 8, minHeight: 50 };
const etiquetaEstilo: CSSProp = { display: "block", fontSize: 13, color: "#6B7280", marginBottom: 4 };
const tablaEstilo: CSSProp = { width: "100%", borderCollapse: "collapse", background: "white" };
const contenedorTablaEstilo: CSSProp = { maxHeight: 420, overflowY: "auto", border: "1px solid #E5E7EB", borderRadius: 6, marginTop: 12 };
const celdaEstilo: CSSProp = { border: "1px solid #E5E7EB", padding: 8, textAlign: "left" };
const itemModalEstilo: CSSProp = {
  padding: 10,
  borderRadius: 6,
  border: "1px solid #E5E7EB",
  marginBottom: 8,
  cursor: "pointer",
};

type CSSProp = import("react").CSSProperties;
