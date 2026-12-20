export type ThemeKind = "a5-organizational" | "a6-people" | "a7-physical" | "a8-technological";

export interface ControlDefinition {
  code: string; // "A.5.1" .. "A.8.34"
  theme: ThemeKind;
  titleEs: string;
  titleEn: string;
}

export interface FrameworkCatalog {
  id: "iso27001-annex-a";
  labelEs: string;
  labelEn: string;
  controls: ControlDefinition[];
}

function themeOf(controlCode: string): ThemeKind {
  if (controlCode.startsWith("A.5.")) return "a5-organizational";
  if (controlCode.startsWith("A.6.")) return "a6-people";
  if (controlCode.startsWith("A.7.")) return "a7-physical";
  if (controlCode.startsWith("A.8.")) return "a8-technological";
  throw new Error(`Codigo de control fuera del Anexo A: ${controlCode}`);
}

function c(code: string, titleEs: string, titleEn: string): ControlDefinition {
  return { code, theme: themeOf(code), titleEs, titleEn };
}

export const ISO27001_ANNEX_A: FrameworkCatalog = {
  id: "iso27001-annex-a",
  labelEs: "ISO 27001:2022 — Anexo A",
  labelEn: "ISO 27001:2022 — Annex A",
  controls: [
    // ── A.5 Organizacional (37) ─────────────────────────────────────────────
    c("A.5.1", "Políticas de seguridad de la información", "Policies for information security"),
    c("A.5.2", "Roles y responsabilidades de seguridad", "Information security roles and responsibilities"),
    c("A.5.3", "Segregación de funciones", "Segregation of duties"),
    c("A.5.4", "Responsabilidades de la dirección", "Management responsibilities"),
    c("A.5.5", "Contacto con autoridades", "Contact with authorities"),
    c("A.5.6", "Contacto con grupos de interés", "Contact with special interest groups"),
    c("A.5.7", "Inteligencia de amenazas", "Threat intelligence"),
    c("A.5.8", "Seguridad en la gestión de proyectos", "Information security in project management"),
    c("A.5.9", "Inventario de información y activos", "Inventory of information and other associated assets"),
    c("A.5.10", "Uso aceptable de activos", "Acceptable use of information and other associated assets"),
    c("A.5.11", "Devolución de activos", "Return of assets"),
    c("A.5.12", "Clasificación de la información", "Classification of information"),
    c("A.5.13", "Etiquetado de la información", "Labelling of information"),
    c("A.5.14", "Transferencia de información", "Information transfer"),
    c("A.5.15", "Control de acceso", "Access control"),
    c("A.5.16", "Gestión de identidades", "Identity management"),
    c("A.5.17", "Información de autenticación", "Authentication information"),
    c("A.5.18", "Derechos de acceso", "Access rights"),
    c("A.5.19", "Seguridad con proveedores", "Information security in supplier relationships"),
    c("A.5.20", "Seguridad en acuerdos con proveedores", "Addressing information security within supplier agreements"),
    c("A.5.21", "Cadena de suministro ICT", "Managing information security in the ICT supply chain"),
    c("A.5.22", "Seguimiento de servicios de proveedores", "Monitoring, review and change management of supplier services"),
    c("A.5.23", "Uso seguro de servicios en la nube", "Information security for use of cloud services"),
    c("A.5.24", "Planificación de respuesta a incidentes", "Information security incident management planning and preparation"),
    c("A.5.25", "Evaluación de eventos de seguridad", "Assessment and decision on information security events"),
    c("A.5.26", "Respuesta a incidentes", "Response to information security incidents"),
    c("A.5.27", "Aprendizaje de incidentes", "Learning from information security incidents"),
    c("A.5.28", "Recogida de evidencia", "Collection of evidence"),
    c("A.5.29", "Seguridad durante disrupciones", "Information security during disruption"),
    c("A.5.30", "Preparación ICT para continuidad", "ICT readiness for business continuity"),
    c("A.5.31", "Requisitos legales y contractuales", "Legal, statutory, regulatory and contractual requirements"),
    c("A.5.32", "Propiedad intelectual", "Intellectual property rights"),
    c("A.5.33", "Protección de registros", "Protection of records"),
    c("A.5.34", "Privacidad y protección de PII", "Privacy and protection of PII"),
    c("A.5.35", "Revisión independiente", "Independent review of information security"),
    c("A.5.36", "Conformidad con políticas y normas", "Compliance with policies, rules and standards for information security"),
    c("A.5.37", "Procedimientos operativos documentados", "Documented operating procedures"),
    // ── A.6 Personas (8) ────────────────────────────────────────────────────
    c("A.6.1", "Investigación de antecedentes", "Screening"),
    c("A.6.2", "Términos de empleo", "Terms and conditions of employment"),
    c("A.6.3", "Concienciación y formación", "Information security awareness, education and training"),
    c("A.6.4", "Proceso disciplinario", "Disciplinary process"),
    c("A.6.5", "Responsabilidades post-contrato", "Responsibilities after termination or change of employment"),
    c("A.6.6", "Acuerdos de confidencialidad", "Confidentiality or non-disclosure agreements"),
    c("A.6.7", "Teletrabajo", "Remote working"),
    c("A.6.8", "Notificación de eventos de seguridad", "Information security event reporting"),
    // ── A.7 Físicos (14) ────────────────────────────────────────────────────
    c("A.7.1", "Perímetros de seguridad física", "Physical security perimeters"),
    c("A.7.2", "Entrada física", "Physical entry"),
    c("A.7.3", "Seguridad de oficinas y salas", "Securing offices, rooms and facilities"),
    c("A.7.4", "Seguridad física monitorizada", "Physical security monitoring"),
    c("A.7.5", "Protección frente a amenazas físicas", "Protecting against physical and environmental threats"),
    c("A.7.6", "Trabajo en áreas seguras", "Working in secure areas"),
    c("A.7.7", "Escritorio y pantalla limpios", "Clear desk and clear screen"),
    c("A.7.8", "Ubicación y protección de equipos", "Equipment siting and protection"),
    c("A.7.9", "Activos fuera de las instalaciones", "Security of assets off-premises"),
    c("A.7.10", "Medios de almacenamiento", "Storage media"),
    c("A.7.11", "Servicios auxiliares", "Supporting utilities"),
    c("A.7.12", "Seguridad de cables", "Cabling security"),
    c("A.7.13", "Mantenimiento de equipos", "Equipment maintenance"),
    c("A.7.14", "Eliminación segura de equipos", "Secure disposal or re-use of equipment"),
    // ── A.8 Tecnológicos (34) ───────────────────────────────────────────────
    c("A.8.1", "Dispositivos de usuario", "User endpoint devices"),
    c("A.8.2", "Derechos de acceso privilegiados", "Privileged access rights"),
    c("A.8.3", "Restricción de acceso a la información", "Information access restriction"),
    c("A.8.4", "Acceso al código fuente", "Access to source code"),
    c("A.8.5", "Autenticación segura", "Secure authentication"),
    c("A.8.6", "Gestión de capacidad", "Capacity management"),
    c("A.8.7", "Protección contra malware", "Protection against malware"),
    c("A.8.8", "Gestión de vulnerabilidades técnicas", "Management of technical vulnerabilities"),
    c("A.8.9", "Gestión de configuración", "Configuration management"),
    c("A.8.10", "Eliminación de información", "Information deletion"),
    c("A.8.11", "Enmascarado de datos", "Data masking"),
    c("A.8.12", "Prevención de fuga de datos", "Data leakage prevention"),
    c("A.8.13", "Copia de seguridad de información", "Information backup"),
    c("A.8.14", "Redundancia de los sistemas", "Redundancy of information processing facilities"),
    c("A.8.15", "Registro de eventos (logging)", "Logging"),
    c("A.8.16", "Actividades de monitorización", "Monitoring activities"),
    c("A.8.17", "Sincronización de relojes", "Clock synchronization"),
    c("A.8.18", "Programas de utilidad privilegiados", "Use of privileged utility programs"),
    c("A.8.19", "Instalación de software en sistemas", "Installation of software on operational systems"),
    c("A.8.20", "Seguridad de redes", "Networks security"),
    c("A.8.21", "Servicios de red seguros", "Security of network services"),
    c("A.8.22", "Segregación de redes", "Segregation of networks"),
    c("A.8.23", "Filtrado web", "Web filtering"),
    c("A.8.24", "Uso de criptografía", "Use of cryptography"),
    c("A.8.25", "Ciclo de vida de desarrollo seguro", "Secure development life cycle"),
    c("A.8.26", "Requisitos de seguridad de aplicaciones", "Application security requirements"),
    c("A.8.27", "Arquitectura de sistemas seguros", "Secure system architecture and engineering principles"),
    c("A.8.28", "Codificación segura", "Secure coding"),
    c("A.8.29", "Pruebas de seguridad en desarrollo y aceptación", "Security testing in development and acceptance"),
    c("A.8.30", "Desarrollo de sistemas externalizado", "Outsourced system development"),
    c("A.8.31", "Separación de entornos dev/test/prod", "Separation of development, test and production environments"),
    c("A.8.32", "Gestión de cambios", "Change management"),
    c("A.8.33", "Información de prueba", "Test information"),
    c("A.8.34", "Protección de sistemas durante pruebas de auditoría", "Protection of information systems during audit testing"),
  ],
};
