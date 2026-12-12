const ID_FRAGMENT = /^[0-9A-F]{8}[^0-9A-F]{1,8}[0-9A-F]{4}$/iu;

/** Parse exactly one sanitized sqlcmd row without depending on the console code page. */
export function parseRecoveryOutput(output) {
  if (typeof output !== 'string') throw new Error('OUTPUT_SHAPE_INVALID');
  const rows = output.split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => /^\d+\|/u.test(line));
  if (rows.length !== 1) throw new Error('OUTPUT_SHAPE_INVALID');

  const columns = rows[0].split('|').map((value) => value.trim());
  if (columns.length !== 5 || !/^\d+$/u.test(columns[0])) throw new Error('OUTPUT_SHAPE_INVALID');
  const count = BigInt(columns[0]);
  const ids = columns.slice(1);
  if (count === 1n) {
    if (!ids.every((value) => ID_FRAGMENT.test(value))) throw new Error('OUTPUT_SHAPE_INVALID');
  } else if (ids.some((value) => value !== '')) {
    throw new Error('OUTPUT_SHAPE_INVALID');
  }

  return {
    candidateCount: columns[0],
    ids: count === 1n ? ids : [],
  };
}
