"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { AppShell } from "@/components/AppShell";
import { RutaProtegida } from "@/components/RutaProtegida";
import { Modal } from "@/components/Modal";
import { useStore } from "@/useStore";
import { admisionesStore } from "@/stores/admisionesStore";
import { cargarAdmisiones, registrarAdmision } from "@/actions/admisionesActions";
import { contratosStore } from "@/stores/contratosStore";
import { cargarContratos } from "@/actions/contratosActions";
import type { Contrato } from "@/services/servicioContratos";

export default function AdmisionesPage() {
  const admisiones = useStore(
    (l) => admisionesStore.subscribe(l),
    () => admisionesStore.getAdmisiones()
  );
  const contratos = useStore(
    (l) => contratosStore.subscribe(l),
    () => contratosStore.getContratos()
  );

  const [paciente, setPaciente] = useState("");
  const [documento, setDocumento] = useState("");
  const [eapb, setEapb] = useState("");
  const [contratoSeleccionado, setContratoSeleccionado] = useState<Contrato | null>(null);
  const [modalEapbAbierto, setModalEapbAbierto] = useState(false);

  useEffect(() => {
    cargarAdmisiones();
    cargarContratos();
  }, []);

  function seleccionarEapb(contrato: Contrato) {
    setEapb(contrato.entidadContratante);
    setContratoSeleccionado(contrato);
    setModalEapbAbierto(false);
  }

  async function manejarCrear(e: FormEvent) {
    e.preventDefault();
    if (!paciente || !documento || !eapb) return;
    await registrarAdmision({
      paciente,
      documento,
      eapb,
      fechaAdmision: new Date().toISOString().slice(0, 10),
    });
    setPaciente("");
    setDocumento("");
    setEapb("");
    setContratoSeleccionado(null);
  }

  return (
    <RutaProtegida>
      <AppShell>
        <h1>Gestión administrativa — Admisión de usuarios</h1>

        <form onSubmit={manejarCrear} style={formEstilo}>
          <input placeholder="Nombre del paciente" value={paciente} onChange={(e) => setPaciente(e.target.value)} style={campoEstilo} />
          <input placeholder="Documento" value={documento} onChange={(e) => setDocumento(e.target.value)} style={campoEstilo} />
          <input placeholder="EAPB" value={eapb} readOnly style={{ ...campoEstilo, background: "#F3F4F6" }} />
          <button type="button" onClick={() => setModalEapbAbierto(true)}>
            Buscar EAPB / contrato
          </button>
          <button type="submit">Registrar admisión</button>
        </form>

        {contratoSeleccionado && (
          <div style={infoContratoEstilo}>
            <strong>EAPB seleccionada:</strong> {contratoSeleccionado.entidadContratante}
            <br />
            <strong>Servicios cubiertos:</strong> {contratoSeleccionado.serviciosCubiertos || "—"}
            <br />
            <strong>Vigencia:</strong> {contratoSeleccionado.vigenciaDesde} — {contratoSeleccionado.vigenciaHasta}
          </div>
        )}

        <div style={contenedorTablaEstilo}>
          <table style={tablaEstilo}>
            <thead>
              <tr>
                <th style={celdaEstilo}>Paciente</th>
                <th style={celdaEstilo}>Documento</th>
                <th style={celdaEstilo}>EAPB</th>
                <th style={celdaEstilo}>Fecha de admisión</th>
              </tr>
            </thead>
            <tbody>
              {admisiones.map((a) => (
                <tr key={a.id}>
                  <td style={celdaEstilo}>{a.paciente}</td>
                  <td style={celdaEstilo}>{a.documento}</td>
                  <td style={celdaEstilo}>{a.eapb}</td>
                  <td style={celdaEstilo}>{a.fechaAdmision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Modal titulo="Buscar EAPB / contrato" abierto={modalEapbAbierto} onCerrar={() => setModalEapbAbierto(false)}>
          {contratos.length === 0 && <p>No hay contratos registrados.</p>}
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {contratos.map((c) => (
              <li key={c.id} style={itemModalEstilo} onClick={() => seleccionarEapb(c)}>
                <strong>{c.entidadContratante}</strong>
                <div style={{ fontSize: 12, color: "#6B7280" }}>
                  Servicios: {c.serviciosCubiertos || "—"} · Vigencia: {c.vigenciaDesde} a {c.vigenciaHasta}
                </div>
              </li>
            ))}
          </ul>
        </Modal>
      </AppShell>
    </RutaProtegida>
  );
}

const formEstilo: CSSProperties = { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" };
const campoEstilo: CSSProperties = { padding: 8, border: "1px solid #D1D5DB", borderRadius: 6 };
const infoContratoEstilo: CSSProperties = {
  background: "#EFF6FF",
  border: "1px solid #BFDBFE",
  borderRadius: 6,
  padding: "10px 14px",
  fontSize: 13,
  color: "#1E3A8A",
  marginBottom: 16,
  lineHeight: 1.6,
};
const contenedorTablaEstilo: CSSProperties = {
  maxHeight: 420,
  overflowY: "auto",
  border: "1px solid #E5E7EB",
  borderRadius: 6,
};
const tablaEstilo: CSSProperties = { width: "100%", borderCollapse: "collapse", background: "white" };
const celdaEstilo: CSSProperties = { border: "1px solid #E5E7EB", padding: 8, textAlign: "left" };
const itemModalEstilo: CSSProperties = {
  padding: 10,
  borderRadius: 6,
  border: "1px solid #E5E7EB",
  marginBottom: 8,
  cursor: "pointer",
};
