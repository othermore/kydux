// What the welcome page does before it is drawn (docs/dev/architecture.md, D369): an
// address of the game is sent on to the game, a child who has played to the game's
// start, and a first visit at the site's root to the page of its language. A plain
// script in the page's head: it runs before the first paint. It reads the saved games
// as src/progress/games.ts keeps them, and writes nothing.
(function () {
  var root = document.documentElement;
  var hash = location.hash;
  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }
  function parsed(key) {
    try {
      return JSON.parse(read(key) || 'null');
    } catch (e) {
      return null;
    }
  }
  function kept(key) {
    var value = parsed(key);
    return value && typeof value === 'object' ? value : null;
  }
  // Any address of the game: sent on to it as it is.
  if (hash !== '' && hash !== '#about') {
    location.replace('/play/' + location.search + hash);
    return;
  }
  // The saved games: the single document of before, and the list.
  var legacy = kept('kydux.progress');
  var list = parsed('kydux.games');
  var games = (Array.isArray(list) ? list : [])
    .filter(function (entry) {
      return entry && typeof entry.id === 'string';
    })
    .map(function (entry) {
      return { id: entry.id, played: String(entry.played || ''), progress: kept('kydux.game.' + entry.id) };
    })
    .filter(function (game) {
      return game.progress;
    });
  var played =
    !!(legacy && legacy.wizard) ||
    games.some(function (game) {
      return game.progress.wizard;
    });
  if (played) root.dataset.played = '';
  // The welcome page asked for by its name: this page, as it is.
  if (hash === '#about') return;
  // A child who has played, and the tester's mode, go to the game.
  if (played || /(^|&)debug(=|&|$)/.test(location.search.slice(1))) {
    location.replace('/play/' + location.search);
    return;
  }
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  // The site's root, a first visit: the page of the language kept, or of the browser's.
  var pages = {};
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (link) {
    var language = link.getAttribute('hreflang');
    // The path alone: the address names the published host on every host.
    if (language !== 'x-default') pages[language] = new URL(link.href).pathname;
  });
  games.sort(function (a, b) {
    return b.played.localeCompare(a.played);
  });
  var current = read('kydux.current');
  var game =
    games.filter(function (one) {
      return one.id === current;
    })[0] || games[0];
  var progress = game ? game.progress : legacy;
  var wanted = progress && typeof progress.language === 'string' && pages[progress.language] ? progress.language : null;
  if (!wanted) {
    var tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < tags.length && !wanted; i += 1) {
      var primary = String(tags[i]).toLowerCase().split('-')[0];
      if (pages[primary]) wanted = primary;
    }
  }
  if (wanted && pages[wanted] !== '/') location.replace(pages[wanted] + location.search);
})();
