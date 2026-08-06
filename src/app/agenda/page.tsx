"use client";

import { useEffect, type CSSProperties } from "react";
import { AppShell } from "@/components/AppShell";
import { RutaProtegida } from "@/components/RutaProtegida";
import { useStore } from "@/useStore";
import { agendaStore } from "@/stores/agendaStore";
import { cargarAgenda, confirmarCita } from "@/actions/agendaActions";

export default function AgendaPage() {
  const citas = useStore(
    (l) => agendaStore.subscribe(l),
    () => agendaStore.getCitas()
  );

  useEffect(() => {
    cargarAgenda();
  }, []);

  return (
    <RutaProtegida>
      <AppShell>
        <h1>Agenda de citas</h1>
        <div style={contenedorTablaEstilo}>
          <table style={tablaEstilo}>
            <thead>
              <tr>
                <th style={celdaEstilo}>Paciente</th>
                <th style={celdaEstilo}>Profesional</th>
                <th style={celdaEstilo}>Fecha</th>
                <th style={celdaEstilo}>Estado</th>
                <th style={celdaEstilo}></th>
              </tr>
            </thead>
            <tbody>
              {citas.map((c) => (
                <tr key={c.id}>
                  <td style={celdaEstilo}>{c.paciente}</td>
                  <td style={celdaEstilo}>{c.profesional}</td>
                  <td style={celdaEstilo}>{c.fecha}</td>
                  <td style={celdaEstilo}>
                    <span style={{ color: c.estado === "confirmada" ? "#16A34A" : "#F59E0B" }}>
                      {c.estado}
                    </span>
                  </td>
                  <td style={celdaEstilo}>
                    {c.estado === "pendiente" && (
                      <button onClick={() => confirmarCita(c.id)}>Confirmar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AppShell>
    </RutaProtegida>
  );
}

const contenedorTablaEstilo: CSSProperties = { maxHeight: 420, overflowY: "auto", border: "1px solid #E5E7EB", borderRadius: 6 };
const tablaEstilo: CSSProperties = { width: "100%", borderCollapse: "collapse", background: "white" };
const celdaEstilo: CSSProperties = { border: "1px solid #E5E7EB", padding: 8, textAlign: "left" };
