// Pruebas de la lógica de la calculadora (sin navegador). Ejecutar con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  calcularResultado,
  puntuarColchon,
  elegirConjuntos,
  firmezaBasePorPeso,
  etiquetaFirmeza,
  resumenCompartible,
  codificarCompartir,
  existeEnMedida,
  distanciaFirmeza,
  decodificarCompartir,
} from '../src/lib/calculadora.js';
import { dibujarPlano } from '../src/lib/dibujo.js';
import { textoTienda } from '../src/lib/productos.js';
import { minutosLectura, relacionados } from '../src/lib/blog.js';

const productos = JSON.parse(readFileSync(new URL('../src/datos/productos.json', import.meta.url), 'utf8'));

function entrada(cambios = {}) {
  return {
    habitacionLargo: 300,
    habitacionAncho: 300,
    camaAncho: 150,
    camaLargo: 190,
    personas: 1,
    personasDatos: [
      { peso: 70, postura: 'boca_arriba' },
      { peso: 60, postura: 'boca_arriba' },
    ],
    calor: false,
    guardar: 'nada',
    acceso: 'normal',
    anchoPaso: null,
    presupuesto: 'sinLimite',
    ...cambios,
  };
}

test('1. Caso normal: cabe con paso cómodo y sin canapé con almacenaje', () => {
  const res = calcularResultado(entrada({ habitacionLargo: 280, habitacionAncho: 300 }));
  assert.equal(res.ok, true);
  assert.equal(res.cabe, true);
  assert.equal(res.orientacion, 'a_lo_largo');
  assert.equal(res.paso, 150);
  assert.equal(res.pie, 90);
  assert.equal(res.valorPaso.nivel, 'comodo');
  assert.equal(res.firmeza.numero, 5);
  assert.equal(res.firmeza.etiqueta, 'media');
  assert.equal(res.colchon.principal, 'hibrido');
  assert.equal(res.canape.tipo, 'somier');
});

test('2. Habitación diminuta: cabe, pero el paso es estrecho y no hay sitio para abrir', () => {
  const res = calcularResultado(
    entrada({ habitacionLargo: 200, habitacionAncho: 200, guardar: 'mucho', presupuesto: 'menos400' }),
  );
  assert.equal(res.cabe, true);
  assert.equal(res.paso, 50);
  assert.equal(res.pie, 10);
  assert.equal(res.valorPaso.nivel, 'estrecho');
  assert.equal(res.canape.tipo, 'abatible');
  assert.equal(res.canape.sinEspacio, true);
  const conjuntos = elegirConjuntos(res, productos);
  assert.equal(conjuntos.conjuntos.length, 0);
  assert.match(conjuntos.mensaje, /No recomendamos un canapé con apertura/);
});

test('3. Sin paso libre: la cama ocupa todo el ancho de la habitación', () => {
  const res = calcularResultado(entrada({ habitacionLargo: 200, habitacionAncho: 150, guardar: 'ropa' }));
  assert.equal(res.cabe, true);
  assert.equal(res.paso, 0);
  assert.equal(res.valorPaso.nivel, 'sin_paso');
  assert.equal(res.canape.sinEspacio, true);
});

test('4. La cama no cabe ni girada', () => {
  const res = calcularResultado(entrada({ habitacionLargo: 200, habitacionAncho: 140 }));
  assert.equal(res.ok, true);
  assert.equal(res.cabe, false);
  assert.match(res.mensaje, /no cabe/);
});

test('5. Dos personas con pesos y posturas muy distintas: híbrido de muelles ensacados', () => {
  const res = calcularResultado(
    entrada({
      habitacionLargo: 300,
      habitacionAncho: 300,
      personas: 2,
      personasDatos: [
        { peso: 55, postura: 'lateral' },
        { peso: 105, postura: 'boca_arriba' },
      ],
      guardar: 'ropa',
      presupuesto: 'de400a800',
    }),
  );
  assert.equal(res.firmeza.aconsejaMuelles, true);
  assert.ok(res.firmeza.diferencia >= 2);
  assert.equal(res.colchon.principal, 'hibrido');
  assert.equal(res.canape.tipo, 'arcon');
  assert.equal(res.canape.apertura, 'lateral');
});

test('6. Acceso estrecho y hueco menor que la cama: colchón enrollable y canapé en piezas', () => {
  const res = calcularResultado(
    entrada({ personas: 1, personasDatos: [{ peso: 80, postura: 'boca_abajo' }], guardar: 'ropa', acceso: 'estrecho', anchoPaso: 120, presupuesto: 'de400a800' }),
  );
  assert.equal(res.colchon.principal, 'viscoelastica');
  assert.equal(res.colchon.alternativa, 'latex');
  assert.equal(res.firmeza.numero, 6);
  assert.equal(res.firmeza.etiqueta, 'media-firme');
  assert.ok(res.avisos.some((t) => t.includes('pide el canapé en piezas o desmontable')));
});

test('7. Calor, dos personas y mucho almacenaje: híbrido con apertura lateral', () => {
  const res = calcularResultado(
    entrada({
      habitacionLargo: 300,
      habitacionAncho: 350,
      camaAncho: 180,
      camaLargo: 200,
      personas: 2,
      personasDatos: [
        { peso: 95, postura: 'boca_arriba' },
        { peso: 85, postura: 'boca_arriba' },
      ],
      calor: true,
      guardar: 'mucho',
      presupuesto: 'mas1200',
    }),
  );
  assert.equal(res.orientacion, 'a_lo_largo');
  assert.equal(res.paso, 170);
  assert.equal(res.colchon.principal, 'hibrido');
  assert.equal(res.colchon.alternativa, 'muelles');
  assert.equal(res.canape.tipo, 'abatible');
  assert.equal(res.canape.apertura, 'lateral');
});

test('8. Peso alto y postura boca abajo: firmeza firme y híbrido', () => {
  const res = calcularResultado(
    entrada({
      habitacionLargo: 260,
      habitacionAncho: 240,
      personas: 1,
      personasDatos: [{ peso: 115, postura: 'boca_abajo' }],
      guardar: 'ropa',
      presupuesto: 'de800a1200',
    }),
  );
  assert.equal(res.orientacion, 'atravesada');
  assert.equal(res.paso, 110);
  assert.equal(res.pie, 50);
  assert.equal(res.firmeza.numero, 7);
  assert.equal(res.firmeza.etiqueta, 'firme');
  assert.equal(res.colchon.principal, 'hibrido');
  assert.equal(res.canape.apertura, 'lateral');
});

test('9. Presupuesto muy bajo: avisa de que no hay precios comprobados y muestra conjuntos sin precio', () => {
  const res = calcularResultado(entrada({ guardar: 'mucho', presupuesto: 'menos400' }));
  assert.ok(res.avisos.some((t) => t.includes('No tenemos precios comprobados')));
  assert.ok(res.avisos.some((t) => t.includes('Con presupuesto ajustado')));
  const conjuntos = elegirConjuntos(res, productos);
  assert.equal(conjuntos.conjuntos.length, 3);
  for (const c of conjuntos.conjuntos) assert.ok(c.avisos.includes('Precio: Consultar en la tienda.'));
});

test('10. La habitación mide lo mismo que la cama: sin paso y sin apertura', () => {
  const res = calcularResultado(entrada({ habitacionLargo: 190, habitacionAncho: 150, guardar: 'mucho' }));
  assert.equal(res.cabe, true);
  assert.equal(res.paso, 0);
  assert.equal(res.pie, 0);
  assert.equal(res.canape.sinEspacio, true);
});

test('11. Coloca la cama en la posición que deja más paso', () => {
  const res = calcularResultado(entrada({ habitacionLargo: 400, habitacionAncho: 220 }));
  assert.equal(res.orientacion, 'atravesada');
  assert.equal(res.paso, 250);
  assert.equal(res.pie, 30);
  assert.equal(res.valorPaso.nivel, 'comodo');
});

test('12. Rechaza datos fuera de rango con mensajes claros', () => {
  const res = calcularResultado(entrada({ habitacionLargo: 50, personasDatos: [{ peso: 400, postura: 'boca_arriba' }] }));
  assert.equal(res.ok, false);
  assert.ok(res.errores.some((t) => t.includes('largo de la habitación')));
  assert.ok(res.errores.some((t) => t.includes('peso de la persona 1')));
});

test('13. Recomienda muelles y no hay: ofrece híbridos comprobados y explica por qué', () => {
  const res = calcularResultado(
    entrada({ personas: 2, personasDatos: [{ peso: 55, postura: 'lateral' }, { peso: 105, postura: 'boca_arriba' }], guardar: 'ropa' }),
  );
  res.colchon.principal = 'muelles';
  const conjuntos = elegirConjuntos(res, productos);
  assert.equal(conjuntos.conjuntos.length, 3);
  assert.equal(conjuntos.conjuntos[0].colchon.id, 'pikolin-galeon');
  assert.ok(conjuntos.conjuntos.every((c) => c.colchon.tipo === 'hibrido' && c.colchon.estado === 'verificado_web_oficial'));
  assert.match(conjuntos.mensajeColchon, /muelles ensacados/);
  assert.equal(conjuntos.conjuntos[0].cama.tipo, 'abatible');
  assert.match(conjuntos.mensaje, /arcón con cajones, pero no tenemos ninguna confirmada.*levantando la tapa/);
});

test('14. Base fija ideal y ninguna confirmada: ofrece el canapé confirmado más parecido y dice por qué', () => {
  const conjuntos = elegirConjuntos(calcularResultado(entrada()), productos);
  assert.ok(conjuntos.conjuntos.length === 3 && conjuntos.conjuntos.every((c) => c.cama.tipo === 'abatible'));
  assert.equal(conjuntos.conjuntos[0].colchon.id, 'pikolin-galeon');
  assert.match(conjuntos.mensaje, /base fija, pero no tenemos ninguna confirmada en 150×190 cm/);
  assert.match(conjuntos.mensaje, /Por qué: .*espacio para guardar que no has pedido/);
});

test('15. Compartir: el enlace ida y vuelta y sin peso, postura, calor ni presupuesto', () => {
  const e = entrada({
    habitacionLargo: 350,
    habitacionAncho: 350,
    camaAncho: 180,
    camaLargo: 200,
    personas: 2,
    personasDatos: [
      { peso: 95, postura: 'boca_arriba' },
      { peso: 85, postura: 'lateral' },
    ],
    calor: true,
    guardar: 'mucho',
    presupuesto: 'mas1200',
  });
  const res = calcularResultado(e);
  const payload = resumenCompartible(e, res);
  const texto = codificarCompartir(payload);
  assert.deepEqual(decodificarCompartir(texto), payload);
  const plano = JSON.stringify(payload);
  for (const dato of ['peso', 'postura', 'calor', 'presupuesto', '95', '85']) assert.ok(!plano.includes(dato), dato);
  assert.equal(decodificarCompartir('no-valido!'), null);
});

test('16. El dibujo a escala muestra el paso y marca cuando no cabe', () => {
  const e = entrada({ habitacionLargo: 350, habitacionAncho: 350, camaAncho: 180, camaLargo: 200, guardar: 'mucho' });
  const svg = dibujarPlano(e, calcularResultado(e));
  assert.match(svg, /^<svg/);
  assert.match(svg, /350 cm/);
  assert.match(svg, /paso libre/);
  const fuera = dibujarPlano(entrada({ habitacionLargo: 200, habitacionAncho: 140 }), calcularResultado(entrada({ habitacionLargo: 200, habitacionAncho: 140 })));
  assert.match(fuera, /No cabe/);
});

test('17. Las reglas de firmeza son coherentes (más peso, más firmeza) y las etiquetas cubren toda la escala', () => {
  let anterior = -Infinity;
  for (let kg = 30; kg <= 200; kg += 5) {
    const v = firmezaBasePorPeso(kg);
    assert.ok(v >= anterior, `firmeza baja con más peso en ${kg} kg`);
    anterior = v;
  }
  assert.equal(etiquetaFirmeza(2), 'blanda');
  assert.equal(etiquetaFirmeza(4), 'media-blanda');
  assert.equal(etiquetaFirmeza(5), 'media');
  assert.equal(etiquetaFirmeza(6), 'media-firme');
  assert.equal(etiquetaFirmeza(8), 'firme');
});

const recomendar = (cambios, lista = productos) => elegirConjuntos(calcularResultado(entrada(cambios)), lista);
const colchonesDe = (c) => [...new Set([...c.conjuntos.map((x) => x.colchon.id), ...c.colchonesSueltos.map((p) => p.id)])];
const canapesDe = (c) => [...new Set([...c.conjuntos.map((x) => x.cama.id), ...c.canapesSueltos.map((p) => p.id)])];
// Modelos inventados solo para probar las reglas. No están en la web.
const falso = (id, categoria, tipo, extra = {}) => ({ id, nombre: id, marca: 'Prueba', categoria, tipo, apertura: null, medidas: '150×190 cm', firmeza: 'Media', estado: 'verificado_web_oficial', ...extra });

test('18. Descarta los colchones que no existen en la medida de la cama', () => {
  // De los híbridos, 160×190 solo existe en Pikolin Galeón; 200×200, solo en los dos Emma.
  assert.deepEqual(colchonesDe(recomendar({ camaAncho: 160, camaLargo: 190 })), ['pikolin-galeon']);
  assert.deepEqual(colchonesDe(recomendar({ camaAncho: 200, camaLargo: 200, habitacionAncho: 400 })).sort(), ['emma-original', 'emma-original-elite']);
});

test('19. Ordena por la firmeza más parecida a la orientativa', () => {
  const ligera = colchonesDe(recomendar({ personasDatos: [{ peso: 50, postura: 'boca_arriba' }] }));
  assert.equal(ligera[0], 'emma-original'); // orientativa media-blanda
  const media = colchonesDe(recomendar({ personasDatos: [{ peso: 80, postura: 'boca_arriba' }] }));
  assert.equal(media.at(-1), 'emma-original'); // orientativa media: los dos «media» van delante
  assert.equal(media.length, 3);
});

test('20. Ningún colchón ni canapé confirmado en la medida: lo dice claro y no propone nada', () => {
  const c = recomendar({ camaAncho: 170, camaLargo: 210, guardar: 'mucho' });
  assert.deepEqual([c.conjuntos, c.colchonesSueltos, c.canapesSueltos], [[], [], []]);
  assert.match(c.mensajeColchon, /no tenemos ningún colchón confirmado en 170×210 cm/);
  assert.match(c.mensaje, /no tenemos ningún canapé confirmado en 170×210 cm/);
});

test('21. Hay colchones pero ningún canapé confirmado en 180×190: enseña solo colchones y lo explica', () => {
  const con = recomendar({ guardar: 'mucho' });
  assert.equal(con.conjuntos[0].cama.id, 'pikolin-naturbox');
  assert.equal(con.mensaje, null);
  assert.ok(recomendar({ guardar: 'mucho', camaAncho: 160, camaLargo: 200 }).conjuntos.length === 3);
  assert.ok(con.conjuntos[0].avisos.some((t) => t.includes('existe en 150×190 cm')));
  const sin = recomendar({ guardar: 'mucho', camaAncho: 180, camaLargo: 190 });
  assert.equal(sin.conjuntos.length, 0);
  assert.deepEqual(sin.colchonesSueltos.map((p) => p.id), ['pikolin-galeon']);
  assert.deepEqual(sin.canapesSueltos, []);
  assert.match(sin.mensaje, /no tenemos ningún canapé confirmado en 180×190 cm/);
});

test('22. Un modelo sin medidas conocidas no se da por disponible', () => {
  assert.equal(existeEnMedida({ medidas: null }, { ancho: 150, largo: 190 }), null);
  assert.equal(existeEnMedida({ medidas: '90×190, 150×190 cm' }, { ancho: 150, largo: 190 }), true);
  assert.equal(existeEnMedida({ medidas: '90×190, 150×190 cm' }, { ancho: 150, largo: 200 }), false);
});

test('23. Dos personas: la espuma es la que más suma, como dice Sleep Foundation', () => {
  const p = puntuarColchon({ personas: 2, calor: false, pesoMaximo: 70, acceso: 'normal', diferenciaFuerte: false }).puntos;
  assert.ok(p.viscoelastica > p.hibrido && p.hibrido > p.muelles && p.muelles > p.latex);
});

test('24. Los productos con datos de la marca llevan sus condiciones con fecha y sin textos internos', () => {
  for (const p of productos) {
    assert.doesNotMatch(JSON.stringify(p), /error 403|nuestro entorno/i, p.id);
    if (p.estado === 'verificado_web_oficial') assert.match(p.condiciones.fecha, /^\d{4}-\d{2}-\d{2}$/, p.id);
    else assert.equal(p.condiciones, undefined, p.id);
  }
});

test('25. Blog: tiempo de lectura y relacionados', () => {
  assert.equal(minutosLectura('palabra '.repeat(200)), 1);
  assert.equal(minutosLectura('palabra '.repeat(201)), 2);
  const e = (id, categoria, orden) => ({ id, data: { categoria, orden } });
  const a = e('a', 'Medidas', 1);
  assert.deepEqual(relacionados(a, [a, e('b', 'Canapés', 2), e('c', 'Medidas', 9), e('d', 'Canapés', 3)]).map((x) => x.id), ['c', 'b', 'd']);
});

test('26. Nunca recomienda un modelo pendiente de comprobar ni fuera de medida (miles de combinaciones)', () => {
  const medidas = [[80, 190], [90, 190], [90, 200], [105, 190], [135, 190], [140, 200], [150, 190], [150, 200], [160, 190], [160, 200], [180, 200], [200, 200], [170, 210]];
  const posturas = ['lateral', 'boca_arriba', 'boca_abajo', 'varia'];
  let total = 0;
  let conPropuesta = 0;
  for (const [camaAncho, camaLargo] of medidas)
    for (const guardar of ['nada', 'ropa', 'mucho'])
      for (const calor of [true, false])
        for (const acceso of ['normal', 'estrecho'])
          for (const personas of [1, 2])
            for (const peso of [45, 75, 120])
              for (const postura of posturas)
                for (const habitacionAncho of [205, 260, 400]) {
                  const res = calcularResultado(
                    entrada({ camaAncho, camaLargo, guardar, calor, acceso, personas, habitacionAncho, personasDatos: [{ peso, postura }, { peso: 60, postura: 'lateral' }] }),
                  );
                  if (!res.ok || !res.cabe) continue;
                  total++;
                  const c = elegirConjuntos(res, productos);
                  const usados = [...c.conjuntos.flatMap((x) => [x.colchon, x.cama]), ...c.colchonesSueltos, ...c.canapesSueltos];
                  if (usados.length) conPropuesta++;
                  for (const p of usados) {
                    assert.equal(p.estado, 'verificado_web_oficial', p.id);
                    assert.notEqual(p.marca, 'Flex');
                    assert.equal(existeEnMedida(p, res.cama), true, `${p.id} en ${camaAncho}×${camaLargo}`);
                  }
                  // Si falta el tipo ideal, siempre hay una explicación.
                  const tipos = new Set([...c.conjuntos.map((x) => x.colchon.tipo), ...c.colchonesSueltos.map((p) => p.tipo)]);
                  if (!tipos.has(res.colchon.principal)) assert.match(c.mensajeColchon, /confirmado/);
                  if (!c.conjuntos.some((x) => x.cama.tipo === res.canape.tipo)) assert.ok(c.mensaje || c.canapesSueltos.length);
                }
  assert.ok(total > 5000, `solo ${total}`);
  assert.ok(conPropuesta > 1000);
});

test('27. Un modelo pendiente no sale aunque sea del tipo ideal y diga tener la medida', () => {
  const pendientes = ['hibrido', 'muelles', 'viscoelastica', 'latex'].map((t) => falso(`p-${t}`, 'colchon', t, { estado: 'pendiente_verificacion' }));
  const c = recomendar({ guardar: 'mucho' }, [...pendientes, falso('p-abatible', 'canape', 'abatible', { estado: 'pendiente_verificacion' })]);
  assert.deepEqual([colchonesDe(c), canapesDe(c)], [[], []]);
  assert.match(c.mensajeColchon, /ningún colchón confirmado/);
  assert.match(c.mensaje, /ningún canapé confirmado/);
});

test('28. Un modelo confirmado pero sin medidas conocidas tampoco se propone', () => {
  const c = recomendar({ guardar: 'mucho' }, [falso('sin-medidas', 'colchon', 'hibrido', { medidas: null }), falso('canape-sin', 'canape', 'abatible', { medidas: null })]);
  assert.deepEqual([colchonesDe(c), canapesDe(c)], [[], []]);
});

test('29. Si hay uno confirmado del tipo ideal, va ese y sin mensaje de sustitución', () => {
  const lista = [falso('hib', 'colchon', 'hibrido'), falso('lat', 'colchon', 'latex'), falso('aba', 'canape', 'abatible')];
  const c = recomendar({ calor: true, guardar: 'mucho' }, lista); // con calor, el ideal es el látex
  assert.deepEqual(colchonesDe(c), ['lat']);
  assert.equal(c.mensajeColchon, null);
  assert.equal(c.mensaje, null);
});

test('30. Espuma o látex ideales y ninguno confirmado: híbrido más parecido, con su motivo', () => {
  const hibridos = productos.filter((p) => p.tipo === 'hibrido' || p.categoria === 'canape');
  const latex = recomendar({ calor: true }, hibridos);
  assert.ok(latex.conjuntos.every((x) => x.colchon.tipo === 'hibrido'));
  assert.match(latex.mensajeColchon, /tipo ideal es látex, pero no tenemos ninguno confirmado en 150×190 cm.*Por qué: deja pasar más aire/);
  const espuma = recomendar({ acceso: 'estrecho' }, hibridos);
  assert.match(espuma.mensajeColchon, /tipo ideal es espuma viscoelástica.*Por qué: lleva capas de espuma/);
  assert.match(espuma.conjuntos[0].razones[0], /No es tu tipo ideal/);
});

test('31. Con calor, la espuma es el último recurso entre los parecidos', () => {
  const lista = [falso('visco', 'colchon', 'viscoelastica'), falso('mue', 'colchon', 'muelles')];
  assert.deepEqual(colchonesDe(recomendar({ calor: true }, lista)), ['mue']);
});

test('32. Un canapé que no tiene sitio para abrirse no se propone', () => {
  const lista = [falso('hib', 'colchon', 'hibrido'), falso('frontal', 'canape', 'abatible', { apertura: 'frontal' })];
  const c = recomendar({ guardar: 'mucho', habitacionLargo: 200, habitacionAncho: 300 }, lista); // 150 cm al lado, 10 a los pies
  assert.deepEqual(canapesDe(c), []);
  assert.deepEqual(colchonesDe(c), ['hib']);
  assert.match(c.mensaje, /no tienen sitio para abrirse/);
});

test('33. Canapé confirmado y ningún colchón en la medida: enseña el canapé y avisa del colchón', () => {
  const c = recomendar({ guardar: 'mucho' }, [falso('aba', 'canape', 'abatible')]);
  assert.deepEqual(canapesDe(c), ['aba']);
  assert.match(c.mensajeColchon, /ningún colchón confirmado/);
});

test('34. Botón de la tienda: «Ir a la web de…» si el enlace va a la portada', () => {
  for (const p of productos) {
    assert.equal(textoTienda(p), p.marca === 'Flex' ? 'Ir a la web de Flex' : `Ver precio en ${p.marca}`, p.id);
  }
  assert.equal(textoTienda({ marca: 'Flex', fuenteOficial: 'https://www.flex.es/colchones/modelo' }), 'Ver precio en Flex');
});

test('35. Los modelos de espuma y látex salen cuando son el tipo ideal, con la firmeza que usa la marca', () => {
  const espuma = recomendar({ acceso: 'estrecho' });
  assert.ok(espuma.conjuntos.length === 3 && espuma.conjuntos.every((c) => c.colchon.tipo === 'viscoelastica'));
  assert.equal(espuma.mensajeColchon, null);
  const latex = recomendar({ calor: true });
  assert.deepEqual(colchonesDe(latex), ['pikolin-pole']);
  assert.ok(latex.conjuntos.every((c) => c.avisos.some((t) => /camas articuladas/.test(t))));
  for (const p of productos.filter((x) => x.categoria === 'colchon' && x.estado === 'verificado_web_oficial')) {
    assert.ok(Number.isFinite(distanciaFirmeza(p, 5)), `${p.id}: firmeza sin traducir`);
  }
});

test('36. Con sitio solo a un lado no propone canapés que se abren por los pies; y el de poco fondo va detrás', () => {
  const lado = recomendar({ guardar: 'mucho', habitacionLargo: 200, camaAncho: 135, camaLargo: 190 }); // 10 cm a los pies
  assert.equal(lado.conjuntos[0].cama.id, 'pikolin-naturbox-juv');
  assert.ok(lado.conjuntos.every((c) => c.cama.apertura !== 'frontal'));
  assert.ok(!canapesDe(recomendar({ guardar: 'mucho' })).includes('pikolin-design-al-aire'));
});

test('37. Cada modelo confirmado enlaza a su ficha oficial y sus medidas están bien escritas', () => {
  for (const p of productos.filter((x) => x.estado === 'verificado_web_oficial')) {
    assert.match(p.fuenteOficial, /^https:\/\/www\.(pikolin\.com|emma-colchon\.es)\/.{8,}/, p.id);
    assert.match(p.medidas, /^(\d{2,3}×\d{3}, )*\d{2,3}×\d{3} cm$/, p.id);
    assert.equal(p.precio, null);
  }
});
