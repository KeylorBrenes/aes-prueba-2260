import stringWidth from 'string-width';

export function columnas(filas, derecha) {
  const anchos = filas.reduce(
    (maximos, fila) => fila.map((texto, i) => Math.max(maximos[i] ?? 0, stringWidth(texto))),
    [],
  );
  return filas.map((fila) => fila
    .map((texto, i) => {
      const relleno = ' '.repeat(anchos[i] - stringWidth(texto));
      return i === derecha ? relleno + texto : texto + relleno;
    })
    .join('  ')
    .trimEnd());
}
