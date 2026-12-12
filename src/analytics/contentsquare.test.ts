import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ CONTENTSQUARE_TAG_ID: '' }));
vi.mock('../config/env', () => env);

import { initContentsquare } from './contentsquare';

const tag = () => document.getElementById('contentsquare-tag') as HTMLScriptElement | null;

describe('initContentsquare', () => {
  beforeEach(() => {
    tag()?.remove();
    delete window._uxa;
  });
  afterEach(() => {
    env.CONTENTSQUARE_TAG_ID = '';
    window.history.replaceState(null, '', '/');
  });

  it('não carrega nada sem o ID do tag', () => {
    initContentsquare();
    expect(tag()).toBeNull();
    expect(window._uxa).toBeUndefined();
  });

  it('carrega o script do tag com o ID configurado e registra o caminho atual', () => {
    env.CONTENTSQUARE_TAG_ID = 'abc123';
    window.history.replaceState(null, '', '/past#topo');

    initContentsquare();

    expect(tag()?.src).toBe('https://t.contentsquare.net/uxa/abc123.js');
    expect(tag()?.async).toBe(true);
    expect(window._uxa).toEqual([['setPath', '/past?__topo']]);
  });

  it('não injeta o script duas vezes', () => {
    env.CONTENTSQUARE_TAG_ID = 'abc123';
    initContentsquare();
    initContentsquare();
    expect(document.querySelectorAll('#contentsquare-tag')).toHaveLength(1);
  });
});
