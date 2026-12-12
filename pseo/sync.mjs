// Expands pseo_pattern × facts into `page` rows, and stores the computed age tables in `age_map`.
import { query, recordset, run } from './db.mjs';
import { humanAge, stageAt } from '../assets/pet-age-model.mjs';

export const model = (s) => ({ maturity: s.maturity_months / 12, top: Number(s.lifespan_max_y), record: Number(s.record_max_y) });

/** "Guinea Pig" → "Guinea pig": database names are title case, page text is sentence case. */
export const sentence = (s) => s[0] + s.slice(1).toLowerCase();

/** Ages shown in a species table: months for short-lived animals, years for the rest. */
export function tableAges(s) {
  const top = Number(s.lifespan_max_y);
  const ages =
    top <= 4
      ? [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 3.5, 4].filter((a) => a <= top + 1)
      : top <= 20
        ? [0.5, ...Array.from({ length: top }, (_, i) => i + 1)]
        : [1, 2, 3, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].filter((a) => a <= top);
  return [...new Set([...ages, ...s.leaf_ages])].filter((a) => a <= Number(s.record_max_y)).sort((a, b) => a - b);
}

const fill = (pattern, vars) => pattern.replace(/\{(\w+)\}/g, (_, k) => {
  if (vars[k] === undefined) throw new Error(`no value for {${k}} in "${pattern}"`);
  return vars[k];
});

export function syncSmallPets() {
  const species = query(`SELECT * FROM species WHERE kind = 'small-pet' ORDER BY sort_order`);
  const [sub, leaf] = ['sub', 'leaf'].map(
    (role) => query(`SELECT p.*, c.slug AS cluster FROM pseo_pattern p JOIN cluster c ON c.id = p.cluster_id WHERE c.slug = 'small-pets' AND p.role = '${role}'`)[0],
  );

  const pages = [];
  const ageMap = [];
  for (const s of species) {
    const base = { species: s.slug, Species: s.common_name };
    const kw = { species: s.common_name.toLowerCase() };
    const path = fill(sub.path_pattern, base);
    const row = { cluster_id: sub.cluster_id, species_id: s.id };
    pages.push({
      ...row, path, archetype: 'tool', role: 'sub', parent: sub.parent_path, param_value: null,
      primary_keyword: fill(sub.keyword_pattern, kw), nav_label: `${sentence(s.common_name)} age calculator`, indexable: sub.default_index,
    });
    for (const n of s.leaf_ages) {
      pages.push({
        ...row, path: fill(leaf.path_pattern, { ...base, n }), archetype: 'pseo', role: 'leaf', parent: path, param_value: n,
        primary_keyword: fill(leaf.keyword_pattern, { ...kw, n }), nav_label: `${n}-year-old ${s.common_name.toLowerCase()}`, indexable: leaf.default_index,
      });
    }
    for (const age of tableAges(s)) {
      ageMap.push({ species_id: s.id, pet_age_y: age, human_age_y: Number(humanAge(age, model(s)).toFixed(1)), life_stage: stageAt(age, model(s)) });
    }
  }

  // `indexable` is only set on insert: promoting a leaf later is a decision made in the database, not undone here.
  run(`BEGIN;
    INSERT INTO page (path, archetype, role, cluster_id, primary_keyword, nav_label, species_id, param_kind, param_value, origin, status, indexable, data_complete)
    SELECT r.path, r.archetype, r.role, r.cluster_id, r.primary_keyword, r.nav_label, r.species_id,
           CASE WHEN r.param_value IS NULL THEN NULL ELSE 'years' END, r.param_value, 'generated', 'live', r.indexable, true
    FROM ${recordset(pages, 'path text, archetype text, role text, cluster_id int, primary_keyword text, nav_label text, species_id int, param_value numeric, indexable boolean')}
    ON CONFLICT (path) DO UPDATE SET primary_keyword = EXCLUDED.primary_keyword, nav_label = EXCLUDED.nav_label, data_complete = true, status = 'live';
    UPDATE page p SET parent_id = q.id
    FROM ${recordset(pages.map((p) => ({ path: p.path, parent: p.parent })), 'path text, parent text')} JOIN page q ON q.path = r.parent
    WHERE p.path = r.path;
    DELETE FROM age_map USING species s WHERE s.id = species_id AND s.kind = 'small-pet';
    INSERT INTO age_map (species_id, pet_age_y, human_age_y, life_stage, method, source_id)
    SELECT r.species_id, r.pet_age_y, r.human_age_y, r.life_stage, 'three-anchor linear model', (SELECT id FROM source WHERE slug = 'agepaws-model')
    FROM ${recordset(ageMap, 'species_id int, pet_age_y numeric, human_age_y numeric, life_stage text')};
    UPDATE page SET status = 'live', indexable = true, data_complete = true
    WHERE path IN ('/small-pet-age-calculator/', '/methodology/') AND status = 'planned';
  COMMIT;`);
  return { species: species.length, pages: pages.length, ages: ageMap.length };
}
