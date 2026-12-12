// Talks to the local PostgreSQL container through `docker exec psql`, so the repo keeps zero npm dependencies.
import { execFileSync } from 'node:child_process';
import { site } from './config.mjs';

function psql(sql) {
  const { container, user, name } = site.db;
  return execFileSync('docker', ['exec', '-i', container, 'psql', '-qAtX', '-v', 'ON_ERROR_STOP=1', '-U', user, '-d', name], {
    input: sql,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}

export const run = (sql) => void psql(sql);

/** Rows of a SELECT as objects. */
export function query(sql) {
  const out = psql(`SELECT coalesce(json_agg(t), '[]'::json) FROM (${sql}) t;`).trim();
  return JSON.parse(out);
}

/** A VALUES-ready recordset: pass rows as JSON so nothing needs manual SQL escaping. */
export function recordset(rows, columns) {
  const tag = '$agepaws$';
  const json = JSON.stringify(rows);
  if (json.includes(tag)) throw new Error('unexpected quoting tag in data');
  return `json_to_recordset(${tag}${json}${tag}::json) AS r(${columns})`;
}
