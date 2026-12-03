import type { LaminaPdf, PresentacionCargada } from "./pdfLector";

export interface ProyectoGuardado {
  id: string;
  titulo: string;
  nombreArchivo: string;
  creadoEn: string;
  actualizadoEn: string;
  totalLaminas: number;
  miniaturaDataUrl: string;
  laminas: LaminaPdf[];
  esPredeterminado: boolean;
}

const DB_NAME = "defensa3d_proyectos_db";
const DB_VERSION = 1;
const STORE_NAME = "proyectos";

/**
 * Convierte un nombre de archivo (ej. "Defensa_Final_v2.pdf") en un título legible.
 */
export function limpiarTituloDesdeArchivo(nombreArchivo: string): string {
  const sinExt = nombreArchivo.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
  return sinExt || "Presentación sin título";
}

/**
 * Ordena proyectos: primero el predeterminado, luego los más recientes.
 */
export function ordenarProyectos(lista: ProyectoGuardado[]): ProyectoGuardado[] {
  return [...lista].sort((a, b) => {
    if (a.esPredeterminado !== b.esPredeterminado) {
      return a.esPredeterminado ? -1 : 1;
    }
    return b.actualizadoEn.localeCompare(a.actualizadoEn);
  });
}

export function proyectoAPresentacion(proyecto: ProyectoGuardado): PresentacionCargada {
  return {
    nombreArchivo: proyecto.nombreArchivo,
    laminas: proyecto.laminas
  };
}

function abrirDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("No se pudo abrir IndexedDB."));
  });
}

function ejecutarLecturaTodos(db: IDBDatabase): Promise<ProyectoGuardado[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as ProyectoGuardado[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

function ejecutarEscrituraLista(db: IDBDatabase, lista: ProyectoGuardado[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    for (const item of lista) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listarProyectosGuardados(): Promise<ProyectoGuardado[]> {
  try {
    const db = await abrirDb();
    if (!db) return [];
    const todos = await ejecutarLecturaTodos(db);
    db.close();
    return ordenarProyectos(todos);
  } catch {
    return [];
  }
}

export async function guardarProyectoPdf(
  presentacion: PresentacionCargada,
  tituloOpcional?: string
): Promise<{ proyecto: ProyectoGuardado; lista: ProyectoGuardado[] }> {
  const ahora = new Date().toISOString();
  const db = await abrirDb();
  const existentes = db ? await ejecutarLecturaTodos(db) : [];

  const nuevo: ProyectoGuardado = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    titulo: (tituloOpcional?.trim() || limpiarTituloDesdeArchivo(presentacion.nombreArchivo)).slice(
      0,
      80
    ),
    nombreArchivo: presentacion.nombreArchivo,
    creadoEn: ahora,
    actualizadoEn: ahora,
    totalLaminas: presentacion.laminas.length,
    miniaturaDataUrl: presentacion.laminas[0]?.imagenDataUrl ?? "",
    laminas: presentacion.laminas,
    esPredeterminado: true
  };

  // El nuevo proyecto queda como predeterminado para usarlo de inmediato
  const actualizados: ProyectoGuardado[] = [
    ...existentes.map((p) => ({ ...p, esPredeterminado: false })),
    nuevo
  ];

  if (db) {
    await ejecutarEscrituraLista(db, actualizados);
    db.close();
  }

  return { proyecto: nuevo, lista: ordenarProyectos(actualizados) };
}

export async function marcarProyectoPredeterminado(id: string): Promise<ProyectoGuardado[]> {
  const db = await abrirDb();
  if (!db) return [];
  const existentes = await ejecutarLecturaTodos(db);
  const ahora = new Date().toISOString();
  const actualizados = existentes.map((p) => ({
    ...p,
    esPredeterminado: p.id === id,
    actualizadoEn: p.id === id ? ahora : p.actualizadoEn
  }));
  await ejecutarEscrituraLista(db, actualizados);
  db.close();
  return ordenarProyectos(actualizados);
}

export async function renombrarProyecto(
  id: string,
  nuevoTitulo: string
): Promise<ProyectoGuardado[]> {
  const limpio = nuevoTitulo.trim().slice(0, 80);
  if (!limpio) return listarProyectosGuardados();
  const db = await abrirDb();
  if (!db) return [];
  const existentes = await ejecutarLecturaTodos(db);
  const ahora = new Date().toISOString();
  const actualizados = existentes.map((p) =>
    p.id === id ? { ...p, titulo: limpio, actualizadoEn: ahora } : p
  );
  await ejecutarEscrituraLista(db, actualizados);
  db.close();
  return ordenarProyectos(actualizados);
}

export async function eliminarProyecto(id: string): Promise<ProyectoGuardado[]> {
  const db = await abrirDb();
  if (!db) return [];
  const existentes = await ejecutarLecturaTodos(db);
  const restantes = ordenarProyectos(existentes.filter((p) => p.id !== id));

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    // Si se borró el predeterminado, promover el primero restante
    if (restantes.length > 0 && !restantes.some((p) => p.esPredeterminado)) {
      restantes[0] = { ...restantes[0], esPredeterminado: true };
      store.put(restantes[0]);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  db.close();
  return restantes;
}
