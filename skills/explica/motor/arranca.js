/* Lee el guion incrustado en la página, monta los planos y arranca el motor. */
(async () => {
  'use strict';
  const base = new URL('.', document.currentScript.src).href;
  const carga = (f) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = base + f; s.async = false; s.onload = ok; s.onerror = () => mal(new Error('No carga ' + f)); document.body.appendChild(s); });
  try {
    // Se descargan a la vez y, con async = false, se ejecutan en este orden.
    await Promise.all(['vendor/gsap.min.js', 'vendor/SplitText.min.js', 'vendor/DrawSVGPlugin.min.js', 'vendor/CustomEase.min.js', 'planos.js'].map(carga));
    const guion = JSON.parse(document.getElementById('guion').textContent);
    if (guion.locucion) window.LOCUCION = 'voz.m4a';
    Planos.construir(guion, document.getElementById('video'));
    await carga('kit.js');
    await carga('video.js');
  } catch (e) {
    console.error(e);
    const p = document.createElement('p'); p.className = 'video-error'; p.textContent = e.message; document.body.prepend(p);
  }
})();
