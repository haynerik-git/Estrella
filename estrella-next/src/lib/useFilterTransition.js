'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

// Duraciones (ms) de cada fase
const OUT = 260;
const MOVE = 480;
const IN = 420;
const EASE = 'cubic-bezier(.2,.7,.2,1)';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Anima el cambio de la lista de tarjetas cuando cambia un filtro:
 *   1) las que ya no encajan se reducen y se desvanecen,
 *   2) las que se quedan se deslizan a su nueva posicion (tecnica FLIP) y la rejilla ajusta su altura,
 *   3) las que vuelven aparecen en cascada.
 * Sin animacion al cargar, al cambiar de pagina ni con "reducir animaciones" activado.
 *
 * target  = casas que deben verse ahora (ya filtradas, ordenadas y paginadas)
 * pageKey = cambia al paginar/ordenar: en ese caso el cambio es inmediato
 * Devuelve { list, gridRef, nodeRef(id), noEnter(id) }.
 */
export function useFilterTransition(target, pageKey) {
  const store = useRef(new Map()); // id -> ultima version de la casa (tambien de las que estan saliendo)
  target.forEach((h) => store.current.set(h._id, h));
  const targetIds = target.map((h) => h._id);
  const idsKey = targetIds.join('|');

  const [renderedIds, setRenderedIds] = useState(targetIds);
  const gridRef = useRef(null);
  const nodes = useRef(new Map());
  const noEnterIds = useRef(new Set());
  const settled = useRef(targetIds); // estado logico: ids del ultimo destino
  const lastKey = useRef(pageKey);
  const token = useRef(0);
  const first = useRef(true);
  const latest = useRef(targetIds);
  latest.current = targetIds;
  const rowMin = useRef(0); // mayor altura de tarjeta vista: las filas no encogen al filtrar

  // Mantiene la altura de fila: si desaparece la tarjeta mas alta, las demas conservan su tamano
  const measureRows = () => {
    const g = gridRef.current;
    if (!g) return;
    let m = rowMin.current;
    nodes.current.forEach((n) => { m = Math.max(m, n.offsetHeight); });
    if (m > rowMin.current) {
      rowMin.current = m;
      g.style.gridAutoRows = `minmax(${m}px, 1fr)`;
    }
  };

  // Al cambiar el ancho de la ventana las alturas cambian: se vuelve a medir desde cero
  useEffect(() => {
    let t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        rowMin.current = 0;
        if (gridRef.current) gridRef.current.style.gridAutoRows = '';
        requestAnimationFrame(measureRows);
      }, 150);
    };
    window.addEventListener('resize', onResize);
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ids = latest.current;
    const my = ++token.current;
    const cancelAll = () => nodes.current.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    const settleNow = () => {
      cancelAll();
      settled.current = ids;
      setRenderedIds(ids);
      requestAnimationFrame(() => requestAnimationFrame(measureRows));
    };
    const pageChanged = lastKey.current !== pageKey;
    lastKey.current = pageKey;
    if (first.current || pageChanged || reducedMotion() || !gridRef.current) {
      first.current = false;
      settleNow();
      return undefined;
    }

    const el = (id) => nodes.current.get(id);
    const done = (anims) => Promise.all(anims.map((a) => a.finished.catch(() => {})));

    (async () => {
      // flushSync no puede llamarse dentro del efecto: se pasa a una microtarea (antes de pintar)
      await Promise.resolve();
      if (my !== token.current) return;
      // Termina de golpe lo que estuviera animandose para partir de un DOM limpio
      cancelAll();
      flushSync(() => setRenderedIds(settled.current));
      const prev = settled.current;
      if (prev.join('|') === ids.join('|')) return;
      settled.current = ids;
      const leaving = prev.filter((id) => !ids.includes(id));
      const staying = prev.filter((id) => ids.includes(id));
      const entering = ids.filter((id) => !prev.includes(id));
      // 1) desaparecen
      if (leaving.length) {
        const outs = leaving
          .map((id, i) =>
            el(id)?.animate(
              [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }],
              { duration: OUT, delay: Math.min(i, 8) * 30, easing: 'ease-in', fill: 'forwards' }
            )
          )
          .filter(Boolean);
        await done(outs);
        if (my !== token.current) return;
      }
      // 2) medir -> reorganizar -> animar desde la posicion anterior
      const grid = gridRef.current;
      if (!grid) return;
      const firstRects = new Map(staying.map((id) => [id, el(id)?.getBoundingClientRect()]));
      const h0 = grid.getBoundingClientRect().height;
      entering.forEach((id) => noEnterIds.current.add(id));
      flushSync(() => setRenderedIds(ids));
      measureRows();
      staying.forEach((id) => {
        const node = el(id);
        const f = firstRects.get(id);
        if (!node || !f) return;
        const l = node.getBoundingClientRect();
        const dx = f.left - l.left;
        const dy = f.top - l.top;
        if (dx || dy) node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: MOVE, easing: EASE });
      });
      const h1 = grid.getBoundingClientRect().height;
      if (Math.abs(h1 - h0) > 1) grid.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: MOVE, easing: EASE });
      // 3) aparecen las nuevas, en cascada
      entering.forEach((id, i) =>
        el(id)?.animate(
          [{ opacity: 0, transform: 'translateY(16px) scale(.96)' }, { opacity: 1, transform: 'none' }],
          { duration: IN, delay: 120 + Math.min(i, 10) * 60, easing: EASE, fill: 'backwards' }
        )
      );
    })();
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, pageKey]);

  const list = renderedIds.map((id) => store.current.get(id)).filter(Boolean);
  return {
    list,
    gridRef,
    nodeRef: (id) => (node) => {
      if (node) nodes.current.set(id, node);
      else nodes.current.delete(id);
    },
    noEnter: (id) => noEnterIds.current.has(id),
  };
}
