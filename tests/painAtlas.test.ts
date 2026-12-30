import { describe, expect, it } from 'bun:test';
import { medicationWarnings } from '../src/data/painAtlas/pharm';
import { coverage, teethSelection, updateTeethSelection } from '../src/data/painAtlas/oral';

describe('pain atlas medication overlap rules', () => {
  it('flags two opioid products and clears that warning when either is removed', () => {
    const warning = 'Concurrent opioids can cause additive sedation and respiratory depression. Review the combined regimen; this is not a blanket contraindication.';
    expect(medicationWarnings(['hydroapap', 'oxy'])).toContain(warning);
    expect(medicationWarnings(['hydroapap'])).not.toContain(warning);
    expect(medicationWarnings(['oxy'])).not.toContain(warning);
  });
  it('retains acetaminophen, NSAID, aspirin and sedative warnings together', () => {
    const warnings = medicationWarnings(['apap', 'coldflu', 'hydroapap', 'ibu', 'naprox', 'asa81', 'benzo', 'oxy']);
    expect(warnings).toHaveLength(5);
    expect(warnings.some((s) => s.startsWith('Duplicate acetaminophen:'))).toBe(true);
    expect(warnings.some((s) => s.startsWith('Two NSAIDs together:'))).toBe(true);
    expect(warnings.some((s) => s.startsWith('NSAID with aspirin:'))).toBe(true);
    expect(warnings.some((s) => s.startsWith('Opioid with a sedative:'))).toBe(true);
  });
  it('does not report an overlap for no products or a single opioid', () => {
    expect(medicationWarnings([])).toEqual([]);
    expect(medicationWarnings(['oxy'])).toEqual([]);
    expect(medicationWarnings(['hydroapap'])).toEqual([]);
  });
});

const reload = (query: URLSearchParams) => teethSelection(new URLSearchParams(query.toString()));
describe('oral atlas URL side and pulp coverage', () => {
  for (const side of ['left', 'right'] as const) {
    it(`retains ${side} IAN and first-molar coverage after reload`, () => {
      const query = new URLSearchParams(`view=teeth&block=ian&tooth=lower-${side}-6&side=${side}`);
      const state = reload(query);
      expect(state.side).toBe(side);
      expect(state.selected.side).toBe(side);
      expect(coverage(state.block, state.side, state.selected, state.selected.key)).toEqual({ pulp: true, partialPulp: false, buccal: false, inner: true });
    });
  }
  it('preserves an explicit contralateral block, including across tooth and block changes', () => {
    let query = new URLSearchParams('view=teeth&block=ian&tooth=lower-left-6&side=right&extra=keep');
    query = updateTeethSelection(query, { tooth: 'lower-left-7' });
    query = updateTeethSelection(query, { block: 'incisive' });
    query = updateTeethSelection(query, { block: 'ian' });
    const state = reload(query);
    expect(state.side).toBe('right');
    expect(state.selected.key).toBe('lower-left-7');
    expect(coverage(state.block, state.side, state.selected).pulp).toBe(false);
    expect(query.get('view')).toBe('teeth');
    expect(query.get('extra')).toBe('keep');
  });
  it('writes a side click to the URL and retains it on reload', () => {
    const query = updateTeethSelection(new URLSearchParams('view=teeth&tooth=lower-left-6&side=right'), { side: 'left' });
    expect(query.get('side')).toBe('left');
    const state = reload(query);
    expect(coverage(state.block, state.side, state.selected).pulp).toBe(true);
  });
  it('uses the tooth side for missing or invalid side, and right for the default tooth', () => {
    for (const suffix of ['', '&side=invalid', '&side=LEFT']) {
      expect(teethSelection(new URLSearchParams(`tooth=lower-left-6${suffix}`)).side).toBe('left');
    }
    const defaults = teethSelection(new URLSearchParams('tooth=invalid&block=invalid&side=invalid'));
    expect(defaults.selected.key).toBe('lower-right-6');
    expect(defaults.block.id).toBe('ian');
    expect(defaults.side).toBe('right');
  });
  it('keeps infiltration ipsilateral to its selected tooth, even with a conflicting URL side', () => {
    let query = new URLSearchParams('view=teeth&block=infiltration&tooth=lower-left-6&side=right');
    expect(reload(query).side).toBe('left');
    query = updateTeethSelection(query, { tooth: 'upper-right-6' });
    expect(query.get('side')).toBe('right');
    query = updateTeethSelection(query, { side: 'left' });
    const state = reload(query);
    expect(state.selected.key).toBe('upper-left-6');
    expect(state.side).toBe('left');
    expect(coverage(state.block, state.side, state.selected, state.selected.key).pulp).toBe(true);
  });
});