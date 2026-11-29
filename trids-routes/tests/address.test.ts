import { describe, expect, it } from 'vitest';
import { decideMatch, splitStopList } from '../src/geo';

describe('decideMatch', () => {
  it('accepts one result that contains the postcode', () => {
    const result = decideMatch('14 Victoria Street, Crewe CW1 2BP', [{ lat: 1, lon: 2, label: '14 Victoria Street, Crewe, Cheshire, CW1 2BP, United Kingdom' }]);
    expect(result.ok).toBe(true);
  });

  it('asks you to choose when several places match', () => {
    const result = decideMatch('High Street', [
      { lat: 1, lon: 1, label: 'High Street, Crewe' },
      { lat: 2, lon: 2, label: 'High Street, Nantwich' },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.suggestions).toHaveLength(2);
      expect(result.message).toContain('Pick the right one');
    }
  });

  it('explains how to fix an address that matches nothing', () => {
    const result = decideMatch('notaplace', []);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain('postcode');
  });
});

describe('splitStopList', () => {
  it('keeps a single address together, including commas', () => {
    expect(splitStopList('14 High Street, Crewe CW1 2BP')).toEqual(['14 High Street, Crewe CW1 2BP']);
  });

  it('splits a pasted list into one stop per line', () => {
    expect(splitStopList('14 High Street, Crewe CW1 2BP\n2 Oak Road, Nantwich CW5 5AH\n')).toEqual([
      '14 High Street, Crewe CW1 2BP',
      '2 Oak Road, Nantwich CW5 5AH',
    ]);
  });

  it('splits addresses separated by a semicolon', () => {
    expect(splitStopList('14 High Street, Crewe CW1 2BP; 2 Oak Road, Nantwich CW5 5AH')).toEqual([
      '14 High Street, Crewe CW1 2BP',
      '2 Oak Road, Nantwich CW5 5AH',
    ]);
  });

  it('drops list numbers and blank lines', () => {
    expect(splitStopList('1. Crewe station\n\n- Nantwich square')).toEqual(['Crewe station', 'Nantwich square']);
  });
});
