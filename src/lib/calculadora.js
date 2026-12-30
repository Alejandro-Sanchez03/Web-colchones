// Calculadora de colchón y canapé. Lógica pura: no guarda datos, no envía nada a ningún servidor.
// Todas las reglas son orientativas. Están explicadas en la propia web (/calculadora/#reglas).

export const REGLAS = Object.freeze({
  pasoComodo: 80, // cm libres junto a la cama para considerarlo cómodo
  pasoMinimo: 60, // cm mínimos orientativos (la cifra que más se repite en las guías consultadas)
  aperturaMinima: 60, // cm libres en el lado o a los pies por donde se abre el canapé
  diferenciaPersonas: 2, // diferencia de puntos de firmeza entre dos personas que aconseja muelles
});

export const ETIQUETA_TIPO_COLCHON = {
  viscoelastica: 'Espuma viscoelástica',
  muelles: 'Muelles',
  hibrido: 'Híbrido (muelles y capas de confort)',
  latex: 'Látex',
};

export const ETIQUETA_POSTURA = {
  lateral: 'de lado',
  boca_arriba: 'boca arriba',
  boca_abajo: 'boca abajo',
  varia: 'cambia de postura',
};

export const AJUSTE_POSTURA = { lateral: -1, boca_arriba: 0, boca_abajo: 1, varia: 0 };

export const PRESUPUESTOS = {
  menos400: 'Menos de 400 €',
  de400a800: 'De 400 € a 800 €',
  de800a1200: 'De 800 € a 1.200 €',
  mas1200: 'Más de 1.200 €',
  sinLimite: 'Sin límite definido',
};

const ORDEN_DESEMPATE = ['hibrido', 'muelles', 'viscoelastica', 'latex'];

// Puntos de firmeza (escala orientativa de 1 a 10) según el peso en kg.
// Basado en la tabla de Sleep Foundation: menos de 130 lb (~59 kg) blanda-media;
// 130-230 lb (~59-104 kg) media-blanda a media-firme; más de 230 lb (~104 kg) media-firme a firme.
const NUDOS_PESO = [
  [30, 3],
  [59, 4.5],
  [104, 6],
  [150, 7.5],
];

const LIMITES = {
  habitacion: [100, 1500],
  camaAncho: [60, 220],
  camaLargo: [120, 240],
  peso: [30, 250],
  anchoPaso: [40, 400],
};

function dentro(valor, [min, max]) {
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= min && valor <= max;
}

export function firmezaBasePorPeso(kg) {
  const [x0, y0] = NUDOS_PESO[0];
  if (kg <= x0) return y0;
  for (let i = 1; i < NUDOS_PESO.length; i++) {
    const [xa, ya] = NUDOS_PESO[i - 1];
    const [x1, y1] = NUDOS_PESO[i];
    if (kg <= x1) return ya + ((kg - xa) / (x1 - xa)) * (y1 - ya);
  }
  return NUDOS_PESO[NUDOS_PESO.length - 1][1];
}

export function etiquetaFirmeza(valor) {
  const r = Math.round(valor);
  if (r <= 3) return 'blanda';
  if (r === 4) return 'media-blanda';
  if (r === 5) return 'media';
  if (r === 6) return 'media-firme';
  return 'firme';
}

export function calcularFirmeza(personas) {
  const valores = personas.map((p) => firmezaBasePorPeso(p.peso) + (AJUSTE_POSTURA[p.postura] ?? 0));
  const media = valores.reduce((s, v) => s + v, 0) / valores.length;
  const valor = Math.min(9, Math.max(2, media));
  const diferencia = valores.length === 2 ? Math.abs(valores[0] - valores[1]) : 0;
  return {
    valor: Math.round(valor * 10) / 10,
    numero: Math.round(valor),
    etiqueta: etiquetaFirmeza(valor),
    diferencia: Math.round(diferencia * 10) / 10,
    aconsejaMuelles: diferencia >= REGLAS.diferenciaPersonas,
  };
}

// Geometría: la cama va pegada a una pared. Dos formas de colocarla:
// "a_lo_largo": el largo de la cama sigue el largo de la habitación.
// "atravesada": el largo de la cama va a lo ancho de la habitación.
export function evaluarCabida({ habitacionLargo: L, habitacionAncho: W, camaAncho: a, camaLargo: b }) {
  const opciones = [];
  if (a <= W && b <= L) opciones.push({ orientacion: 'a_lo_largo', paso: W - a, pie: L - b });
  if (b <= W && a <= L) opciones.push({ orientacion: 'atravesada', paso: L - a, pie: W - b });
  opciones.sort((x, y) => y.paso - x.paso || y.pie - x.pie);
  return { cabe: opciones.length > 0, mejor: opciones[0] ?? null };
}

export function valorarPaso(paso) {
  if (paso >= REGLAS.pasoComodo) return { nivel: 'comodo', texto: 'Cómodo' };
  if (paso >= REGLAS.pasoMinimo) return { nivel: 'justo', texto: 'Justo, pero practicable' };
  if (paso > 0) return { nivel: 'estrecho', texto: 'Estrecho: no recomendable' };
  return { nivel: 'sin_paso', texto: 'Sin paso libre' };
}

export function puntuarColchon({ personas, calor, pesoMaximo, acceso, diferenciaFuerte }) {
  const puntos = { hibrido: 0.5, muelles: 0, viscoelastica: 0, latex: 0 };
  const motivos = { hibrido: [], muelles: [], viscoelastica: [], latex: [] };
  const sumar = (tipo, n, texto) => {
    puntos[tipo] += n;
    motivos[tipo].push(texto);
  };

  if (calor) {
    sumar('viscoelastica', -3, 'Pasáis calor: la espuma viscoelástica retiene más calor que otros materiales.');
    sumar('latex', 2, 'Pasáis calor: el látex suele ser más fresco y transpirable.');
    sumar('hibrido', 1, 'Pasáis calor: los híbridos con muelles dejan pasar más aire que la espuma compacta.');
    sumar('muelles', 1, 'Pasáis calor: los muelles dejan circular más aire que la espuma compacta.');
  }
  if (personas === 2) {
    sumar('viscoelastica', 2, 'Dormís dos personas: la espuma viscoelástica es la que menos transmite el movimiento.');
    sumar('muelles', 1, 'Dormís dos personas: los muelles ensacados transmiten menos movimiento que los muelles unidos entre sí.');
    sumar('hibrido', 1, 'Dormís dos personas: los híbridos con muelles ensacados reducen el movimiento, aunque menos que la espuma.');
    sumar('latex', -1, 'Dormís dos personas: el látex transmite algo más de movimiento que la espuma.');
  }
  if (diferenciaFuerte) {
    sumar('hibrido', 2, 'Hay bastante diferencia de peso o de postura entre vosotros: los muelles ensacados del híbrido ceden cada uno por su cuenta.');
    sumar('muelles', 2, 'Hay bastante diferencia de peso o de postura entre vosotros: los muelles ensacados ceden cada uno por su cuenta.');
  }
  if (pesoMaximo >= 100) {
    sumar('hibrido', 1, 'Peso alto: el híbrido combina muelles y soporte de espuma.');
    sumar('latex', 1, 'Peso alto: el látex ofrece un soporte firme y estable.');
    sumar('muelles', -1, 'Peso alto: los muelles tradicionales pueden perder vida útil con mucho peso concentrado.');
  }
  if (acceso === 'estrecho') {
    sumar('viscoelastica', 2, 'Acceso estrecho: la espuma se puede enrollar o comprimir para subirla.');
    sumar('latex', 1, 'Acceso estrecho: algunos látex también se enrollan (confirmar en la ficha del modelo).');
    sumar('hibrido', 0, 'Acceso estrecho: algunos híbridos de muelles ensacados llegan enrollados. Compruébalo en la ficha.');
    sumar('muelles', -2, 'Acceso estrecho: muchos colchones de muelles llegan en una sola pieza.');
  }

  const orden = [...ORDEN_DESEMPATE].sort(
    (x, y) => puntos[y] - puntos[x] || ORDEN_DESEMPATE.indexOf(x) - ORDEN_DESEMPATE.indexOf(y),
  );
  const principal = orden[0];
  const alternativa = orden[1];
  return {
    principal,
    alternativa,
    puntos,
    motivos: motivos[principal].length
      ? motivos[principal]
      : ['Ningún criterio destaca en tu caso: es la opción más equilibrada.'],
    motivosAlternativa: motivos[alternativa],
  };
}

function elegirApertura(lado, pie) {
  if (lado >= REGLAS.aperturaMinima && lado >= pie) return 'lateral';
  if (pie >= REGLAS.aperturaMinima) return 'frontal';
  return null;
}

export function recomendarCanape({ guardar, paso, pie }) {
  if (guardar === 'nada') {
    return {
      tipo: 'somier',
      etiqueta: 'Somier o base fija sin almacenaje',
      apertura: null,
      sinEspacio: false,
      motivos: ['No necesitas guardar nada: una base fija no necesita espacio para abrirse.'],
    };
  }
  const apertura = elegirApertura(paso, pie);
  const sinEspacio = apertura === null;
  const lugar = apertura === 'lateral' ? 'lado' : 'lado de los pies';
  const libre = apertura === 'lateral' ? paso : pie;
  if (guardar === 'ropa') {
    return {
      tipo: 'arcon',
      etiqueta: 'Arcón con cajones',
      apertura,
      sinEspacio,
      motivos: sinEspacio
        ? [`Para abrir los cajones necesitas al menos ${REGLAS.aperturaMinima} cm libres al lado o a los pies. Aquí no hay ese espacio.`]
        : [`Los cajones se abren por el ${lugar}, donde tienes ${libre} cm libres.`],
    };
  }
  return {
    tipo: 'abatible',
    etiqueta: 'Canapé abatible (tapa que se levanta)',
    apertura,
    sinEspacio,
    motivos: sinEspacio
      ? [`Para ponerte delante y usar un canapé abatible con comodidad contamos con ${REGLAS.aperturaMinima} cm libres al lado o a los pies. Aquí no hay ese espacio.`]
      : [`Se abre por el ${lugar}, donde tienes ${libre} cm libres.`],
  };
}

export function avisosAcceso(e) {
  const avisos = [];
  if (e.acceso === 'estrecho') {
    avisos.push('Acceso estrecho: pide el colchón enrollado o comprimido, si el modelo lo permite, y mide el hueco antes de comprar.');
  }
  if (e.anchoPaso) {
    if (e.anchoPaso < e.camaAncho) {
      avisos.push(`El hueco más estrecho (${e.anchoPaso} cm) es menor que la cama (${e.camaAncho} cm): pide el canapé en piezas o desmontable.`);
    } else {
      avisos.push(`El hueco más estrecho (${e.anchoPaso} cm) es igual o mayor que la cama. Confírmalo midiendo con el embalaje.`);
    }
  } else if (e.acceso === 'estrecho') {
    avisos.push('Mide el hueco más estrecho del camino (puerta, ascensor o escalera) antes de decidir.');
  }
  return avisos;
}

export function avisosPresupuesto(clave) {
  const avisos = [
    'No tenemos precios comprobados: no podemos confirmar si un conjunto entra en tu presupuesto. Consulta el precio en la tienda.',
  ];
  if (clave === 'menos400') {
    avisos.push('Con presupuesto ajustado, decide primero si necesitas almacenaje. Como criterio de esta web, un canapé con apertura suele costar más que una base fija.');
  }
  return avisos;
}

export function validarEntrada(e) {
  const errores = [];
  if (!dentro(e.habitacionLargo, LIMITES.habitacion)) errores.push('El largo de la habitación debe estar entre 100 y 1.500 cm.');
  if (!dentro(e.habitacionAncho, LIMITES.habitacion)) errores.push('El ancho de la habitación debe estar entre 100 y 1.500 cm.');
  if (!dentro(e.camaAncho, LIMITES.camaAncho)) errores.push('El ancho de la cama debe estar entre 60 y 220 cm.');
  if (!dentro(e.camaLargo, LIMITES.camaLargo)) errores.push('El largo de la cama debe estar entre 120 y 240 cm.');
  if (e.personas !== 1 && e.personas !== 2) errores.push('Indica si sois una o dos personas.');
  const lista = (e.personasDatos || []).slice(0, e.personas);
  if (lista.length < e.personas) errores.push('Faltan los datos de peso o postura.');
  lista.forEach((p, i) => {
    if (!dentro(p.peso, LIMITES.peso)) errores.push(`El peso de la persona ${i + 1} debe estar entre 30 y 250 kg.`);
    if (!ETIQUETA_POSTURA[p.postura]) errores.push(`Indica la postura de la persona ${i + 1}.`);
  });
  if (!['nada', 'ropa', 'mucho'].includes(e.guardar)) errores.push('Indica qué quieres guardar debajo de la cama.');
  if (!['normal', 'estrecho'].includes(e.acceso)) errores.push('Indica cómo es el acceso a la vivienda.');
  if (e.anchoPaso !== null && e.anchoPaso !== undefined && !dentro(e.anchoPaso, LIMITES.anchoPaso)) {
    errores.push('El ancho del hueco debe estar entre 40 y 400 cm, o déjalo vacío.');
  }
  if (!PRESUPUESTOS[e.presupuesto]) errores.push('Indica tu presupuesto.');
  return errores;
}

export function calcularResultado(entrada) {
  const errores = validarEntrada(entrada);
  if (errores.length) return { ok: false, errores };

  const personas = entrada.personasDatos.slice(0, entrada.personas);
  const firmeza = calcularFirmeza(personas);
  const cabida = evaluarCabida(entrada);
  if (!cabida.cabe) {
    return {
      ok: true,
      cabe: false,
      mensaje: 'La cama no cabe en la habitación ni girada. Revisa las medidas (con cabecero y con los pies) o elige una medida más pequeña.',
      firmeza,
      avisos: [...avisosAcceso(entrada), ...avisosPresupuesto(entrada.presupuesto)],
    };
  }

  const { paso, pie, orientacion } = cabida.mejor;
  const colchon = puntuarColchon({
    personas: entrada.personas,
    calor: entrada.calor,
    pesoMaximo: Math.max(...personas.map((p) => p.peso)),
    acceso: entrada.acceso,
    diferenciaFuerte: firmeza.aconsejaMuelles,
  });
  const canape = recomendarCanape({ guardar: entrada.guardar, paso, pie });
  return {
    ok: true,
    cabe: true,
    cama: { ancho: entrada.camaAncho, largo: entrada.camaLargo },
    orientacion,
    paso,
    pie,
    valorPaso: valorarPaso(paso),
    firmeza,
    colchon,
    canape,
    avisos: [...avisosAcceso(entrada), ...avisosPresupuesto(entrada.presupuesto)],
  };
}

function puntuarApertura(producto, res) {
  if (producto.apertura && producto.apertura === res.canape.apertura) return 2;
  if (!producto.apertura) return 1;
  return 0;
}

const ETIQUETA_TIPO_CANAPE = { abatible: 'abatible', arcon: 'arcón con cajones', somier: 'somier' };

// Punto de la escala orientativa (1 a 10) que corresponde a cada etiqueta de firmeza de las marcas.
export const PUNTOS_FIRMEZA = { blanda: 3, 'media-blanda': 4, media: 5, 'media-firme': 6, firme: 7 };

// true: la ficha oficial incluye esa medida. false: no la incluye. null: no sabemos sus medidas.
export function existeEnMedida(producto, cama) {
  if (!producto.medidas) return null;
  return producto.medidas.replace(/\s*cm$/, '').split(/,\s*/).includes(`${cama.ancho}×${cama.largo}`);
}

export function distanciaFirmeza(producto, objetivo) {
  const puntos = PUNTOS_FIRMEZA[(producto.firmeza || '').toLowerCase()];
  return puntos === undefined ? Infinity : Math.abs(puntos - objetivo);
}

const comprobado = (p) => p.estado === 'verificado_web_oficial';

// Quita los que no existen en la medida. Primero los comprobados; dentro de ellos, la firmeza más parecida.
export function ordenarColchones(lista, res) {
  const d = new Map(lista.map((p) => [p, distanciaFirmeza(p, res.firmeza.valor)]));
  return lista
    .filter((p) => existeEnMedida(p, res.cama) !== false)
    .sort((x, y) => comprobado(y) - comprobado(x) || (d.get(x) === d.get(y) ? 0 : d.get(x) - d.get(y)));
}

// Conjuntos: un colchón del catálogo con un canapé del catálogo. Solo usa tipos ya comprobados en las fichas.
export function elegirConjuntos(res, productos) {
  const vacio = { conjuntos: [], colchonesSueltos: [], mensaje: null, mensajeColchon: null };
  if (!res.ok || !res.cabe) return { ...vacio, mensaje: 'Revisa primero las medidas de la habitación y de la cama.' };

  const colchones = productos.filter((p) => p.categoria === 'colchon' && p.tipo);
  const canapes = productos.filter((p) => p.categoria === 'canape' && p.tipo);

  const { principal, alternativa } = res.colchon;
  const medida = `${res.cama.ancho}×${res.cama.largo} cm`;
  const nombreTipo = (tipo) => ETIQUETA_TIPO_COLCHON[tipo].toLowerCase();
  const deTipo = (tipo) => ordenarColchones(colchones.filter((p) => p.tipo === tipo), res);
  let cols = deTipo(principal);
  let mensajeColchon = null;
  if (!cols.length && principal === 'muelles') {
    cols = deTipo('hibrido').filter(comprobado);
    if (cols.length) {
      mensajeColchon = 'No tenemos colchones comprobados que sean solo de muelles. Te mostramos híbridos comprobados: llevan una capa de muelles ensacados y, encima, capas de espuma o gel.';
    }
  }
  if (!cols.length) {
    cols = deTipo(alternativa);
    mensajeColchon = cols.length
      ? `No tenemos colchones de tipo ${nombreTipo(principal)} en ${medida}. Mostramos los de tipo ${nombreTipo(alternativa)}.`
      : `No tenemos colchones de tipo ${nombreTipo(principal)} ni ${nombreTipo(alternativa)} en ${medida}. Prueba con otra medida de cama.`;
  }

  let camas = [];
  let mensaje = null;
  if (res.canape.tipo === 'somier') {
    mensaje = 'Para una base fija sin almacenaje no tenemos modelos comprobados. Consulta somieres en la tienda.';
  } else if (res.canape.sinEspacio) {
    mensaje = 'No recomendamos un canapé con apertura: no hay espacio libre suficiente. Valora una base fija o guardar en armarios.';
  } else {
    camas = canapes.filter((p) => p.tipo === res.canape.tipo);
    if (!camas.length && res.canape.tipo === 'arcon') {
      camas = canapes.filter((p) => p.tipo === 'abatible');
      if (camas.length) mensaje = 'No tenemos arcones comprobados. Mostramos canapés abatibles, que también guardan ropa de cama.';
    }
    if (!camas.length) mensaje = `No tenemos canapés comprobados de tipo ${ETIQUETA_TIPO_CANAPE[res.canape.tipo]}.`;
  }
  if (camas.length) {
    camas = camas
      .filter((p) => existeEnMedida(p, res.cama) !== false)
      .sort((x, y) => comprobado(y) - comprobado(x) || puntuarApertura(y, res) - puntuarApertura(x, res));
    if (!camas.length) mensaje = `No tenemos canapés en ${medida}.`;
  }

  const pares = [];
  const total = Math.min(3, Math.max(cols.length, camas.length));
  for (let i = 0; cols.length && camas.length && i < total; i++) {
    const colchon = cols[i % cols.length];
    const cama = camas[i % camas.length];
    const id = `${colchon.id}+${cama.id}`;
    if (!pares.some((p) => p.id === id)) pares.push({ id, colchon, cama });
  }

  const conjuntos = pares.map(({ id, colchon, cama }) => {
    const razones = [];
    razones.push(`Colchón: ${ETIQUETA_TIPO_COLCHON[colchon.tipo]}. ${res.colchon.motivos[0]}`);
    let textoApertura;
    if (!cama.apertura) textoApertura = 'La apertura exacta del modelo se confirma en su ficha.';
    else if (res.canape.apertura && cama.apertura === res.canape.apertura) textoApertura = `Apertura ${cama.apertura}: la que mejor cabe en tu habitación.`;
    else textoApertura = `Apertura ${cama.apertura}: no es la que mejor cabe. Revisa el espacio antes de decidir.`;
    razones.push(`Canapé: ${ETIQUETA_TIPO_CANAPE[cama.tipo]}. ${textoApertura}`);
    if (colchon.firmeza) razones.push(`Firmeza ${colchon.firmeza.toLowerCase()} según la marca. La orientativa para ti es ${res.firmeza.etiqueta}.`);
    const avisos = [colchon, cama].map((p) =>
      existeEnMedida(p, res.cama) ? `${p.nombre}: existe en ${medida} según la web oficial.` : `${p.nombre}: confirma en la tienda que existe en ${medida}.`,
    );
    avisos.push('Precio: Consultar en la tienda.');
    return { id, colchon, cama, razones, avisos };
  });

  return {
    conjuntos,
    colchonesSueltos: conjuntos.length ? [] : cols.slice(0, 3),
    mensaje,
    mensajeColchon,
  };
}

// Compartir: solo el resultado y las medidas de la habitación y la cama. Nunca peso, postura, calor ni presupuesto.
export function resumenCompartible(entrada, res) {
  if (!res.ok || !res.cabe) return null;
  return {
    v: 1,
    L: entrada.habitacionLargo,
    W: entrada.habitacionAncho,
    a: entrada.camaAncho,
    b: entrada.camaLargo,
    o: res.orientacion,
    paso: res.paso,
    pie: res.pie,
    f: res.firmeza.numero,
    fe: res.firmeza.etiqueta,
    c: res.colchon.principal,
    ca: res.canape.tipo,
    ap: res.canape.apertura,
    se: res.canape.sinEspacio,
  };
}

export function codificarCompartir(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodificarCompartir(texto) {
  if (!/^[A-Za-z0-9_-]+$/.test(texto)) return null;
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (texto.length % 4)) % 4);
  try {
    const bin = atob(base64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    return obj && obj.v === 1 ? obj : null;
  } catch {
    return null;
  }
}
