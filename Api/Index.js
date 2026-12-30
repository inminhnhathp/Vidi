export default {
  async fetch(request) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'application/json; charset=utf-8'
    };

    if (url.pathname === '/manifest.json') {
      return new Response(JSON.stringify({
        id: 'org.vidi.searchhelper',
        version: '1.0.0',
        name: 'Vidi Search Helper',
        description: 'Chỉ cung cấp tìm kiếm, dùng dữ liệu Cinemeta',
        resources: ['catalog'],
        types: ['movie', 'series'],
        catalogs: [
          { id: 'vidi_search_movie', type: 'movie', name: 'Vidi Search', extra: [{ name: 'search', isRequired: true }] },
          { id: 'vidi_search_series', type: 'series', name: 'Vidi Search', extra: [{ name: 'search', isRequired: true }] }
        ],
        idPrefixes: ['tt']
      }), { headers: cors });
    }

    const m = url.pathname.match(/^\/catalog\/(movie|series)\/(?:[^/]+\/)?search=(.+)\.json$/);
    if (m) {
      const type = m[1];
      const q = decodeURIComponent(m[2]).trim();
      if (!q) return new Response(JSON.stringify({ metas: [] }), { headers: cors });

      const cmUrl = `https://v3-cinemeta.strem.io/catalog/${type}/top/search=${encodeURIComponent(q)}.json`;
      try {
        const r = await fetch(cmUrl);
        const data = await r.json();
        const metas = (data.metas || []).map(x => ({
          id: x.id, type: x.type, name: x.name,
          poster: x.poster, background: x.background,
          description: x.description, releaseInfo: x.releaseInfo,
          imdbRating: x.imdbRating
        }));
        return new Response(JSON.stringify({ metas }), { headers: cors });
      } catch (e) {
        return new Response(JSON.stringify({ metas: [] }), { headers: cors });
      }
    }

    return new Response(JSON.stringify({ ok: true }), { headers: cors });
  }
};
