import { describe, expect, it } from 'bun:test';
import { readFileSync, statSync } from 'node:fs';
import { EMERGENCY_RESOURCES } from '../src/data/clinicalResources';

const page = readFileSync('src/pages/ProcedureLab.tsx', 'utf8');
describe('Procedure Lab integration', () => {
  it('keeps all eight nonempty embedded files and relative scripts', () => {
    const html = readFileSync('public/embeds/procedure-lab/index.html', 'utf8');
    for (const file of ['index.html', 'data.js', 'visuals.js', 'extra.js', 'joints.js', 'approaches.js', 'advanced.js', 'wound.js']) {
      expect(statSync(`public/embeds/procedure-lab/${file}`).size).toBeGreaterThan(0);
      if (file !== 'index.html') expect(html).toContain(`src="${file}"`);
    }
  });
  it('exposes all three lazy routes through the existing library with the requested defaults', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const path of ['/procedure-lab', '/joint-aspiration-lab', '/wound-care-lab']) {
      expect(app).toContain(`<Route path="${path}" element={<ProcedureLab />} />`);
      expect(EMERGENCY_RESOURCES.some(r => r.path === path)).toBe(true);
    }
    expect(page).toContain('defaultView: "wound-care"');
    expect(page.match(/defaultView: "knee-asp"/g)).toHaveLength(2);
  });
  it('validates initial view against every embedded module, including dynamically added joints', () => {
    const match = page.match(/const modules = new Set\((\[[^;]+\])\);/);
    const ids = JSON.parse(match![1]) as string[];
    expect(new Set(ids).size).toBe(41);
    for (const id of ['knee-asp', 'wound-care', 'ankle-asp', 'wrist-asp', 'finger-asp', 'toe-asp', 'special-facet']) expect(ids).toContain(id);
    expect(page).toContain('modules.has(requested) ? requested : page.defaultView');
  });
});
