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
  decodificarCompartir,
} from '../src/lib/calculadora.js';
import { dibujarPlano } from '../src/lib/dibujo.js';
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
  assert.equal(conjuntos.conjuntos[0].cama.id, 'emma-canape-v2');
  assert.match(conjuntos.mensaje, /No tenemos arcones comprobados/);
});

test('14. Base fija sin almacenaje: no inventa canapés y muestra colchones que encajan', () => {
  const res = calcularResultado(entrada());
  const conjuntos = elegirConjuntos(res, productos);
  assert.equal(conjuntos.conjuntos.length, 0);
  assert.match(conjuntos.mensaje, /base fija/);
  assert.equal(conjuntos.colchonesSueltos[0].id, 'pikolin-galeon');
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

const idsRecomendados = (cambios) => {
  const c = elegirConjuntos(calcularResultado(entrada(cambios)), productos);
  return { c, ids: c.colchonesSueltos.map((p) => p.id) };
};

test('18. Descarta los colchones que no existen en la medida de la cama', () => {
  // 160×190 solo existe en Pikolin Galeón; 200×200, solo en los dos Emma.
  assert.deepEqual(idsRecomendados({ camaAncho: 160, camaLargo: 190 }).ids, ['pikolin-galeon']);
  assert.deepEqual(idsRecomendados({ camaAncho: 200, camaLargo: 200, habitacionAncho: 400 }).ids.sort(), ['emma-original', 'emma-original-elite']);
});

test('19. Ordena por la firmeza más parecida a la orientativa', () => {
  const ligera = idsRecomendados({ personasDatos: [{ peso: 50, postura: 'boca_arriba' }] }).ids;
  assert.equal(ligera[0], 'emma-original'); // orientativa media-blanda
  const media = idsRecomendados({ personasDatos: [{ peso: 80, postura: 'boca_arriba' }] }).ids;
  assert.equal(media.at(-1), 'emma-original'); // orientativa media: los dos «media» van delante
  assert.equal(media.length, 3);
});

test('20. Una medida que no tiene ningún modelo comprobado: lo dice y no inventa', () => {
  const { c, ids } = idsRecomendados({ camaAncho: 170, camaLargo: 210 });
  assert.deepEqual(ids, []);
  assert.match(c.mensajeColchon, /170×210 cm/);
});

test('21. Los canapés también se descartan por medida y los comprobados van primero', () => {
  const con = elegirConjuntos(calcularResultado(entrada({ guardar: 'mucho' })), productos);
  assert.equal(con.conjuntos[0].cama.id, 'emma-canape-v2');
  assert.ok(con.conjuntos[0].avisos.some((t) => t.includes('existe en 150×190 cm')));
  const sin = elegirConjuntos(calcularResultado(entrada({ guardar: 'mucho', camaAncho: 160, camaLargo: 200 })), productos);
  assert.ok(sin.conjuntos.length > 0 && sin.conjuntos.every((c) => c.cama.id !== 'emma-canape-v2'));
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
