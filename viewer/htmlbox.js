// An HTML file shown as the page it is, its own scripts and all (Tailwind from a CDN, a notebook
// export, a page a framework built). This page is in the manifest's "sandbox" list and its frame
// has no allow-same-origin, so it runs with an opaque origin: no extension APIs, no Canvas
// cookies, no access to the viewer or to Canvas. The viewer sends the file once; it replaces
// this document.
window.addEventListener(
  'message',
  function once(e) {
    if (e.source !== window.parent) return;
    const m = e.data || {};
    if (m.gcxbox !== 1 || typeof m.html !== 'string') return;
    window.removeEventListener('message', once);
    document.open();
    document.write(m.html);
    document.close();
  },
);
window.parent.postMessage({ gcxbox: 1, type: 'ready' }, '*');
