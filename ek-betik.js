/* Betik ve blok betik (ek-betik) — B2.
   Lua alt kümesi yorumlayıcısı, betik olayları, blok betik, şemalar, modlar.
   Sözleşme: _referans/GENISLEME-SOZLESME.md · Motor: gorsel-betik.md, mod-api.md */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : globalThis;
  function hasS() { try { return typeof S !== 'undefined' && S ? S : null; } catch (e) { return null; } }
  function gLog(msg, level) { try { if (typeof log === 'function') log(msg, level || 'info'); } catch (e) { } }
  function E(s) { try { return typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); } catch (e) { return String(s ?? ''); } }
  function I(n, s, c) { try { return typeof ic === 'function' ? ic(n, s || 13, c) : ''; } catch (e) { return ''; } }
  function escHtml(s) { return E(s); }

  /* ============ Lua tablosu ve değerler ============ */
  var ADIM_SINIRI = 10000;
  var ROWL_API = ['var_get', 'var_set', 'notify', 'goto', 'play_sfx', 'wait', 'on', 'scene'];
  function lt() { var t = {}; t.__lt = true; t.d = {}; return t; }
  function ltGet(t, k) { if (!t || !t.__lt) return null; var v = t.d[String(k)]; return v === undefined ? null : v; }
  function ltSet(t, k, v) { if (!t || !t.__lt) return; if (v === null || v === undefined) delete t.d[String(k)]; else t.d[String(k)] = v; }
  function ltLen(t) { if (typeof t === 'string') return t.length; if (!t || !t.__lt) return 0; var n = 0; while (Object.prototype.hasOwnProperty.call(t.d, String(n + 1))) n++; return n; }
  function ltKeys(t) { return t && t.__lt ? Object.keys(t.d) : []; }
  function toLua(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') return v;
    if (v && v.__lt) return v;
    if (v && v.__fn) return v;
    if (Array.isArray(v)) { var t = lt(); v.forEach(function (x, i) { ltSet(t, i + 1, toLua(x)); }); return t; }
    if (typeof v === 'object') { var t2 = lt(); Object.keys(v).forEach(function (k) { ltSet(t2, k, toLua(v[k])); }); return t2; }
    return null;
  }
  function toJs(v) {
    if (v === null || v === undefined) return null;
    if (!v || !v.__lt) { if (v && v.__fn) return null; return v; }
    var keys = Object.keys(v.d); var n = ltLen(v);
    if (n > 0 && keys.length === n) { var a = []; for (var i = 1; i <= n; i++) a.push(toJs(v.d[String(i)])); return a; }
    var o = {}; keys.forEach(function (k) { o[k] = toJs(v.d[k]); }); return o;
  }
  function isTruthy(v) { return v !== null && v !== undefined && v !== false; }
  function luaTip(v) { if (v === null || v === undefined) return 'nil'; if (v && v.__lt) return 'table'; if (v && (v.__fn || v.__builtin)) return 'function'; return typeof v; }
  function luaStr(v) {
    if (v === null || v === undefined) return 'nil';
    if (v === true) return 'true'; if (v === false) return 'false';
    if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 1000000) / 1000000);
    if (typeof v === 'string') return v;
    if (v && v.__lt) return 'tablo';
    if (v && (v.__fn || v.__builtin)) return 'işlev';
    return String(v);
  }
  function luaErr(msg, line) { var e = new Error(msg); e.luaErr = true; e.line = line || 1; return e; }
  function sayiYap(v, line, op) {
    if (typeof v === 'number') return v;
    if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
    throw luaErr((op ? op + ': ' : '') + 'sayı bekleniyor, gelen: ' + luaStr(v), line);
  }
  function luaEq(a, b) { return a === b; }
  function karsilastir(op, a, b, line) {
    if (op === '==') return luaEq(a, b); if (op === '!=' || op === '~=') return !luaEq(a, b);
    var aN = typeof a === 'number' || (typeof a === 'string' && a.trim() !== '' && !isNaN(Number(a)));
    var bN = typeof b === 'number' || (typeof b === 'string' && b.trim() !== '' && !isNaN(Number(b)));
    var x, y;
    if (aN && bN) { x = Number(a); y = Number(b); }
    else if (typeof a === 'string' && typeof b === 'string') { x = a; y = b; }
    else throw luaErr('Karşılaştırılamıyor: ' + luaStr(a) + ' ve ' + luaStr(b), line);
    if (op === '<') return x < y; if (op === '<=') return x <= y; if (op === '>') return x > y; if (op === '>=') return x >= y;
    return false;
  }

  /* ============ Sözlük çözümleyici (lexer) ============ */
  var ANAHTAR = { 'and': 1, 'break': 1, 'do': 1, 'else': 1, 'elseif': 1, 'end': 1, 'false': 1, 'for': 1, 'function': 1, 'if': 1, 'in': 1, 'local': 1, 'nil': 1, 'not': 1, 'or': 1, 'repeat': 1, 'return': 1, 'then': 1, 'true': 1, 'until': 1, 'while': 1 };
  function lex(code) {
    code = String(code || '');
    var toks = [], i = 0, line = 1, n = code.length;
    function isDigit(c) { return c >= '0' && c <= '9'; }
    function isAlpha(c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_' || c.charCodeAt(0) > 127; }
    while (i < n) {
      var c = code[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
      if (c === '-' && code[i + 1] === '-') {
        if (code.substr(i, 4) === '--[[') { var j = code.indexOf(']]', i + 4); var son = j < 0 ? n : j + 2; for (var k = i; k < son; k++) if (code[k] === '\n') line++; i = son; continue; }
        while (i < n && code[i] !== '\n') i++; continue;
      }
      if (c === '"' || c === "'") {
        var q = c, bas = line, out = ''; i++;
        while (i < n && code[i] !== q) {
          if (code[i] === '\n') throw luaErr('Metin kapanmadan satır bitti', bas);
          if (code[i] === '\\' && i + 1 < n) { var e2 = code[i + 1]; out += e2 === 'n' ? '\n' : e2 === 't' ? '\t' : e2 === 'r' ? '\r' : e2; i += 2; }
          else { out += code[i]; i++; }
        }
        if (i >= n) throw luaErr('Metin kapanmadı', bas);
        i++; toks.push({ t: 'str', v: out, line: bas }); continue;
      }
      if (isDigit(c) || (c === '.' && isDigit(code[i + 1] || ''))) {
        var s2 = ''; while (i < n && isDigit(code[i])) { s2 += code[i]; i++; }
        if (code[i] === '.' && isDigit(code[i + 1] || '')) { s2 += '.'; i++; while (i < n && isDigit(code[i])) { s2 += code[i]; i++; } }
        toks.push({ t: 'num', v: parseFloat(s2), line: line }); continue;
      }
      if (isAlpha(c)) { var s3 = ''; while (i < n && (isAlpha(code[i]) || isDigit(code[i]))) { s3 += code[i]; i++; } toks.push({ t: ANAHTAR[s3] ? 'kw' : 'id', v: s3, line: line }); continue;
      }
      var uc = code.substr(i, 3), iki = code.substr(i, 2);
      if (uc === '...') { toks.push({ t: 'op', v: '...', line: line }); i += 3; continue; }
      if (['..', '==', '~=', '!=', '<=', '>=', '::'].indexOf(iki) >= 0) { toks.push({ t: 'op', v: iki === '!=' ? '~=' : iki, line: line }); i += 2; continue; }
      if ('+-*/%^#(){}[];:,.=<>-'.indexOf(c) >= 0) { toks.push({ t: 'op', v: c, line: line }); i++; continue; }
      throw luaErr('Tanınmayan işret: ' + c, line);
    }
    toks.push({ t: 'eof', v: '<son>', line: line });
    return toks;
  }

  /* ============ Ayrıştırıcı (parser) ============ */
  function parse(code) {
    var toks = lex(code), p = 0;
    function peek() { return toks[p]; }
    function peekAt(x) { return toks[Math.min(p + x, toks.length - 1)]; }
    function next() { return toks[p++]; }
    function hata(msg, tok) { var t = tok || peek(); throw luaErr(msg + ' (bulunan: ' + t.v + ')', t.line); }
    function isKw(s) { var t = peek(); return t.t === 'kw' && t.v === s; }
    function isOp(s) { var t = peek(); return t.t === 'op' && t.v === s; }
    function acceptKw(s) { if (isKw(s)) { p++; return true; } return false; }
    function acceptOp(s) { if (isOp(s)) { p++; return true; } return false; }
    function expectKw(s) { var t = next(); if (!(t.t === 'kw' && t.v === s)) throw luaErr('"' + s + '" bekleniyor, bulunan: ' + t.v, t.line); return t; }
    function expectOp(s) { var t = next(); if (!(t.t === 'op' && t.v === s)) throw luaErr('"' + s + '" bekleniyor, bulunan: ' + t.v, t.line); return t; }
    function expectId() { var t = next(); if (t.t !== 'id') throw luaErr('Ad bekleniyor, bulunan: ' + t.v, t.line); return t; }
    function blockSonuMu(cols) { var t = peek(); return t.t === 'eof' || (t.t === 'kw' && cols.indexOf(t.v) >= 0); }
    function parseBlock(cols) {
      var out = [];
      while (!blockSonuMu(cols)) { var st = parseStmt(); if (st) out.push(st); }
      return out;
    }
    function parseFuncTail(line) {
      expectOp('('); var params = [], vararg = false;
      if (!isOp(')')) {
        while (true) {
          if (isOp('...')) { next(); vararg = true; break; }
          params.push(expectId().v);
          if (!acceptOp(',')) break;
        }
      }
      expectOp(')');
      var body = parseBlock(['end']);
      expectKw('end');
      return { params: params, vararg: vararg, body: body, line: line };
    }
    function hedefOku() {
      var t = expectId(); var node = { k: 'var', ad: t.v, line: t.line };
      while (acceptOp('.')) { var alan = expectId(); node = { k: 'index', obj: node, alan: alan.v, line: alan.line }; }
      return node;
    }
    function parseStmt() {
      var t = peek();
      if (acceptOp(';')) return { k: 'empty', line: t.line };
      if (t.t === 'kw') {
        if (t.v === 'local') {
          next();
          if (acceptKw('function')) { var fnTok = expectId(); var kuy = parseFuncTail(t.line); return { k: 'localfunc', ad: fnTok.v, fn: kuy, line: t.line }; }
          var adlar = [expectId().v];
          while (acceptOp(',')) adlar.push(expectId().v);
          var vals = null;
          if (acceptOp('=')) vals = parseExprList();
          return { k: 'local', adlar: adlar, vals: vals, line: t.line };
        }
        if (t.v === 'function') {
          next();
          var hedef = hedefOku(); var selfli = false;
          if (acceptOp(':')) { var alan = expectId(); hedef = { k: 'index', obj: hedef, alan: alan.v, line: alan.line }; selfli = true; }
          var kuy2 = parseFuncTail(t.line);
          if (selfli) kuy2.params = ['self'].concat(kuy2.params);
          return { k: 'funcdef', hedef: hedef, fn: kuy2, line: t.line };
        }
        if (t.v === 'if') {
          next(); var dal = [{ kosul: parseExpr(), govde: null, line: t.line }];
          expectKw('then'); dal[0].govde = parseBlock(['elseif', 'else', 'end']);
          while (isKw('elseif')) { var et = next(); var eKosul = parseExpr(); expectKw('then'); dal.push({ kosul: eKosul, govde: parseBlock(['elseif', 'else', 'end']), line: et.line }); }
          var baska = null;
          if (acceptKw('else')) baska = parseBlock(['end']);
          expectKw('end');
          return { k: 'if', dallar: dal, baska: baska, line: t.line };
        }
        if (t.v === 'while') { next(); var wKosul = parseExpr(); expectKw('do'); var wGovde = parseBlock(['end']); expectKw('end'); return { k: 'while', kosul: wKosul, govde: wGovde, line: t.line }; }
        if (t.v === 'for') {
          next(); var vTok = expectId();
          if (isKw('in')) throw luaErr('Genel for desteklenmez; sayısal for kullan (for i = 1, 10 do)', t.line);
          expectOp('='); var basla = parseExpr(); expectOp(','); var sinir = parseExpr(); var adim = null;
          if (acceptOp(',')) adim = parseExpr();
          expectKw('do'); var fGovde = parseBlock(['end']); expectKw('end');
          return { k: 'fornum', ad: vTok.v, basla: basla, sinir: sinir, adim: adim, govde: fGovde, line: t.line };
        }
        if (t.v === 'do') { next(); var dGovde = parseBlock(['end']); expectKw('end'); return { k: 'do', govde: dGovde, line: t.line }; }
        if (t.v === 'repeat') { next(); var rGovde = parseBlock(['until']); expectKw('until'); var rKosul = parseExpr(); return { k: 'repeat', kosul: rKosul, govde: rGovde, line: t.line }; }
        if (t.v === 'return') {
          next();
          var rt = peek();
          if (rt.t === 'eof' || (rt.t === 'kw' && /^(end|else|elseif|until)$/.test(rt.v)) || (rt.t === 'op' && rt.v === ';')) { acceptOp(';'); return { k: 'return', vals: [], line: t.line }; }
          var rv = parseExprList(); acceptOp(';');
          return { k: 'return', vals: rv, line: t.line };
        }
        if (t.v === 'break') { next(); return { k: 'break', line: t.line }; }
        hata('Beklenmedik anahtar sözcük', t);
      }
      var ilk = parseExpr();
      if (isOp(',') || isOp('=')) {
        var hedefler = [ilk];
        while (acceptOp(',')) hedefler.push(parseExpr());
        expectOp('=');
        var degerler = parseExprList();
        hedefler.forEach(function (h) { if (h.k !== 'var' && h.k !== 'index') throw luaErr('Atama hedefi değişken ya da tablo alanı olmalı', h.line); });
        return { k: 'assign', hedefler: hedefler, vals: degerler, line: t.line };
      }
      if (ilk.k !== 'call' && ilk.k !== 'mcall') hata('Komut anlaşılmadı; işlev çağrısı ya da atama bekleniyor', t);
      return { k: 'exprstmt', expr: ilk, line: t.line };
    }
    function parseExprList() {
      var out = [parseExpr()];
      while (acceptOp(',')) out.push(parseExpr());
      return out;
    }
    function parseExpr() { return parseOr(); }
    function parseOr() { var l = parseAnd(); while (isKw('or')) { var t = next(); l = { k: 'bin', op: 'or', a: l, b: parseAnd(), line: t.line }; } return l; }
    function parseAnd() { var l = parseCmp(); while (isKw('and')) { var t = next(); l = { k: 'bin', op: 'and', a: l, b: parseCmp(), line: t.line }; } return l; }
    function parseCmp() {
      var l = parseConcat();
      while (peek().t === 'op' && ['==', '~=', '<', '>', '<=', '>='].indexOf(peek().v) >= 0) { var t = next(); l = { k: 'bin', op: t.v, a: l, b: parseConcat(), line: t.line }; }
      return l;
    }
    function parseConcat() { var l = parseAdd(); if (isOp('..')) { var t = next(); return { k: 'bin', op: '..', a: l, b: parseConcat(), line: t.line }; } return l; }
    function parseAdd() { var l = parseMul(); while (isOp('+') || isOp('-')) { var t = next(); l = { k: 'bin', op: t.v, a: l, b: parseMul(), line: t.line }; } return l; }
    function parseMul() { var l = parseUnary(); while (isOp('*') || isOp('/') || isOp('%')) { var t = next(); l = { k: 'bin', op: t.v, a: l, b: parseUnary(), line: t.line }; } return l; }
    function parseUnary() {
      var t = peek();
      if (isKw('not') || isOp('-') || isOp('#')) { next(); var op = t.v === 'not' ? 'not' : t.v; return { k: 'un', op: op, a: parseUnary(), line: t.line }; }
      return parsePow();
    }
    function parsePow() { var l = parsePostfix(); if (acceptOp('^')) { var t = toks[p - 1]; return { k: 'bin', op: '^', a: l, b: parseUnary(), line: t.line }; } return l; }
    function parseArgs() {
      expectOp('('); var args = [];
      if (!isOp(')')) args = parseExprList();
      expectOp(')');
      return args;
    }
    function parsePostfix() {
      var e = parseAtom();
      while (true) {
        var t = peek();
        if (acceptOp('.')) { var a = expectId(); e = { k: 'index', obj: e, alan: a.v, line: a.line }; continue; }
        if (acceptOp('[')) { var ana = parseExpr(); expectOp(']'); e = { k: 'dynindex', obj: e, ana: ana, line: t.line }; continue; }
        if (isOp('(')) { var ag = parseArgs(); e = { k: 'call', fn: e, args: ag, line: t.line }; continue; }
        if (acceptOp(':')) { var m = expectId(); var ma = parseArgs(); e = { k: 'mcall', obj: e, alan: m.v, args: ma, line: m.line }; continue; }
        break;
      }
      return e;
    }
    function parseAtom() {
      var t = next();
      if (t.t === 'num') return { k: 'num', v: t.v, line: t.line };
      if (t.t === 'str') return { k: 'str', v: t.v, line: t.line };
      if (t.t === 'kw' && t.v === 'true') return { k: 'bool', v: true, line: t.line };
      if (t.t === 'kw' && t.v === 'false') return { k: 'bool', v: false, line: t.line };
      if (t.t === 'kw' && t.v === 'nil') return { k: 'nil', line: t.line };
      if (t.t === 'kw' && t.v === 'function') { var kuy = parseFuncTail(t.line); return { k: 'func', fn: kuy, line: t.line }; }
      if (t.t === 'id') return { k: 'var', ad: t.v, line: t.line };
      if (t.t === 'op' && t.v === '...') return { k: 'vararg', line: t.line };
      if (t.t === 'op' && t.v === '(') { var ic = parseExpr(); expectOp(')'); return ic; }
      if (t.t === 'op' && t.v === '{') {
        var kayitlar = [], sira = 0;
        while (!isOp('}')) {
          if (peek().t === 'eof') hata('Tablo kapanmadı', t);
          if (isOp('[')) { next(); var ak = parseExpr(); expectOp(']'); expectOp('='); kayitlar.push({ anahtar: ak, deger: parseExpr() }); }
          else if (peek().t === 'id' && peekAt(1).t === 'op' && peekAt(1).v === '=') { var an = next().v; next(); kayitlar.push({ sabit: an, deger: parseExpr() }); }
          else { sira++; kayitlar.push({ sira: sira, deger: parseExpr() }); }
          if (!acceptOp(',') && !acceptOp(';')) break;
        }
        expectOp('}');
        return { k: 'table', kayitlar: kayitlar, line: t.line };
      }
      throw luaErr('Değer bekleniyor, bulunan: ' + t.v, t.line);
    }
    var govde = parseBlock([]);
    if (peek().t !== 'eof') hata('Kod sonunda beklenmedik bölüm', peek());
    return govde;
  }

  /* ============ Yorumlayıcı ============ */
  function makeEnv(parent) { return { vars: {}, parent: parent || null }; }
  function envGet(env, ad) { var e = env; while (e) { if (Object.prototype.hasOwnProperty.call(e.vars, ad)) return e.vars[ad]; e = e.parent; } return undefined; }
  function envDefine(env, ad, v) { env.vars[ad] = v; }
  function envSet(env, ad, v, kok) {
    var e = env; while (e) { if (Object.prototype.hasOwnProperty.call(e.vars, ad)) { e.vars[ad] = v; return; } e = e.parent; }
    (kok || env).vars[ad] = v;
  }
  function adimSay(ctx, line) { ctx.steps++; if (ctx.steps > ADIM_SINIRI) throw luaErr('Adım sınırı aşıldı (' + ADIM_SINIRI + '). Sonsuz döngü mü var?', line); }
  function varCoeg(adt, env, ctx) {
    var v = envGet(env, adt);
    if (adt === '...') { var rest = envGet(env, '...'); return Array.isArray(rest) ? rest : []; }
    return v === undefined ? null : v;
  }
  function degerleriOku(exprs, env, ctx) {
    var out = [];
    (exprs || []).forEach(function (e, i) {
      if (e.k === 'vararg') { var rest = varCoeg('...', env, ctx); if (i === exprs.length - 1) { rest.forEach(function (x) { out.push(x); }); return; } out.push(rest[0] !== undefined ? rest[0] : null); return; }
      out.push(evalExpr(e, env, ctx));
    });
    return out;
  }
  function evalExpr(n, env, ctx) {
    adimSay(ctx, n.line); ctx.line = n.line;
    switch (n.k) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'bool': return n.v;
      case 'nil': return null;
      case 'var': return varCoeg(n.ad, env, ctx);
      case 'vararg': { var r = varCoeg('...', env, ctx); return r.length ? r[0] : null; }
      case 'func': return { __fn: true, params: n.fn.params, vararg: n.fn.vararg, body: n.fn.body, env: env, line: n.line };
      case 'table': {
        var tb = lt();
        n.kayitlar.forEach(function (ky) {
          var v = evalExpr(ky.deger, env, ctx);
          if (ky.sabit !== undefined) ltSet(tb, ky.sabit, v);
          else if (ky.sira !== undefined) ltSet(tb, ky.sira, v);
          else ltSet(tb, evalExpr(ky.anahtar, env, ctx), v);
        });
        return tb;
      }
      case 'index': {
        var o = evalExpr(n.obj, env, ctx);
        if (o === null || o === undefined) throw luaErr('Boş değerin alanı okunamadı: ' + n.alan, n.line);
        if (o && o.__lt) return ltGet(o, n.alan);
        return null;
      }
      case 'dynindex': {
        var o2 = evalExpr(n.obj, env, ctx); var ana = evalExpr(n.ana, env, ctx);
        if (o2 === null || o2 === undefined) throw luaErr('Boş değerde anahtar okunamadı', n.line);
        if (o2 && o2.__lt) return ltGet(o2, ana);
        return null;
      }
      case 'un': {
        var a = evalExpr(n.a, env, ctx);
        if (n.op === 'not') return !isTruthy(a);
        if (n.op === '-') return -sayiYap(a, n.line, '-');
        if (n.op === '#') { if (typeof a === 'string' || (a && a.__lt)) return ltLen(a); throw luaErr('# yalnız metin ya da tabloda kullanılır', n.line); }
        return null;
      }
      case 'bin': {
        if (n.op === 'and') { var l1 = evalExpr(n.a, env, ctx); return isTruthy(l1) ? evalExpr(n.b, env, ctx) : l1; }
        if (n.op === 'or') { var l2 = evalExpr(n.a, env, ctx); return isTruthy(l2) ? l2 : evalExpr(n.b, env, ctx); }
        var x = evalExpr(n.a, env, ctx), y = evalExpr(n.b, env, ctx);
        if (n.op === '..') {
          if (x !== null && typeof x === 'object') throw luaErr('.. ile yalnız metin ya da sayı birleştirilir', n.line);
          if (y !== null && typeof y === 'object') throw luaErr('.. ile yalnız metin ya da sayı birleştirilir', n.line);
          return luaStr(x) + luaStr(y);
        }
        if (['==', '~=', '<', '>', '<=', '>='].indexOf(n.op) >= 0) return karsilastir(n.op, x, y, n.line);
        var xn = sayiYap(x, n.line, n.op), yn = sayiYap(y, n.line, n.op);
        if (n.op === '+') return xn + yn; if (n.op === '-') return xn - yn; if (n.op === '*') return xn * yn;
        if (n.op === '/') { if (yn === 0) throw luaErr('Sıfıra bölünemiyor', n.line); return xn / yn; }
        if (n.op === '%') { if (yn === 0) throw luaErr('Sıfıra göre mod alınamıyor', n.line); return xn % yn; }
        if (n.op === '^') return Math.pow(xn, yn);
        return null;
      }
      case 'call': {
        var f = evalExpr(n.fn, env, ctx);
        var args = degerleriOku(n.args, env, ctx);
        return callValue(f, args, ctx, n.line);
      }
      case 'mcall': {
        var ob = evalExpr(n.obj, env, ctx);
        if (ob === null || ob === undefined) throw luaErr('Boş değerde işlev çağrılamadı: ' + n.alan, n.line);
        var mf = ob && ob.__lt ? ltGet(ob, n.alan) : null;
        var margs = [ob].concat(degerleriOku(n.args, env, ctx));
        return callValue(mf, margs, ctx, n.line);
      }
    }
    return null;
  }
  function callValue(f, args, ctx, line) {
    ctx.line = line;
    if (f && f.__builtin) {
      try { var r = f.fn(args || [], ctx); return r === undefined ? null : r; }
      catch (e) { if (e && e.luaErr) throw e; throw luaErr(e && e.message ? e.message : String(e), line); }
    }
    if (f && f.__fn) {
      if ((ctx.depth || 0) > 200) throw luaErr('İç içe çağrı sınırı aşıldı (200)', line);
      var env = makeEnv(f.env);
      (f.params || []).forEach(function (pm, i) { envDefine(env, pm, i < (args || []).length ? args[i] : null); });
      envDefine(env, '...', (args || []).slice((f.params || []).length));
      ctx.depth = (ctx.depth || 0) + 1;
      try {
        var res = execBlock(f.body, env, ctx);
        return res && res.ret && res.ret.length ? res.ret[0] : null;
      } finally { ctx.depth--; }
    }
    throw luaErr('İşlev değil, çağrılamıyor: ' + luaStr(f), line);
  }
  function callFnValues(f, args, ctx, line) {
    if (f && f.__fn) {
      if ((ctx.depth || 0) > 200) throw luaErr('İç içe çağrı sınırı aşıldı (200)', line);
      var env = makeEnv(f.env);
      (f.params || []).forEach(function (pm, i) { envDefine(env, pm, i < (args || []).length ? args[i] : null); });
      envDefine(env, '...', (args || []).slice((f.params || []).length));
      ctx.depth = (ctx.depth || 0) + 1;
      try { var res = execBlock(f.body, env, ctx); return res && res.ret ? res.ret : []; }
      finally { ctx.depth--; }
    }
    if (f && f.__builtin) { var r = callValue(f, args, ctx, line); return [r]; }
    throw luaErr('İşlev bulunamadı', line || 1);
  }
  function execBlock(stmts, env, ctx) {
    var kok = ctx.kok;
    for (var i = 0; i < (stmts || []).length; i++) {
      var r = execStmt(stmts[i], env, ctx, kok);
      if (r) return r;
    }
    return null;
  }
  function atamaYap(hedef, deger, env, ctx) {
    if (hedef.k === 'var') { envSet(env, hedef.ad, deger, ctx.kok); return; }
    if (hedef.k === 'index') {
      var o = evalExpr(hedef.obj, env, ctx);
      if (!o || !o.__lt) throw luaErr('Alana yazılamıyor; tablo gerekli (alan: ' + hedef.alan + ')', hedef.line);
      ltSet(o, hedef.alan, deger); return;
    }
    throw luaErr('Atama hedefi anlaşılmadı', hedef.line);
  }
  function execStmt(n, env, ctx) {
    adimSay(ctx, n.line); ctx.line = n.line;
    var r, i;
    switch (n.k) {
      case 'empty': return null;
      case 'local': {
        var vals = n.vals ? degerleriOku(n.vals, env, ctx) : [];
        n.adlar.forEach(function (ad, ix) { envDefine(env, ad, ix < vals.length ? vals[ix] : null); });
        return null;
      }
      case 'localfunc': {
        envDefine(env, n.ad, null);
        envDefine(env, n.ad, { __fn: true, params: n.fn.params, vararg: n.fn.vararg, body: n.fn.body, env: env, line: n.line });
        return null;
      }
      case 'funcdef': {
        var fnv = { __fn: true, params: n.fn.params, vararg: n.fn.vararg, body: n.fn.body, env: env, line: n.line };
        atamaYap(n.hedef, fnv, env, ctx);
        return null;
      }
      case 'assign': {
        var vs = degerleriOku(n.vals, env, ctx);
        n.hedefler.forEach(function (h, ix) { atamaYap(h, ix < vs.length ? vs[ix] : null, env, ctx); });
        return null;
      }
      case 'exprstmt': evalExpr(n.expr, env, ctx); return null;
      case 'return': return { ret: degerleriOku(n.vals, env, ctx) };
      case 'break': return { brk: true };
      case 'do': return execBlock(n.govde, makeEnv(env), ctx);
      case 'if': {
        for (i = 0; i < n.dallar.length; i++) {
          if (isTruthy(evalExpr(n.dallar[i].kosul, env, ctx))) return execBlock(n.dallar[i].govde, makeEnv(env), ctx);
        }
        if (n.baska) return execBlock(n.baska, makeEnv(env), ctx);
        return null;
      }
      case 'while': {
        while (true) {
          adimSay(ctx, n.line);
          if (!isTruthy(evalExpr(n.kosul, env, ctx))) break;
          r = execBlock(n.govde, makeEnv(env), ctx);
          if (r && r.brk) break;
          if (r) return r;
        }
        return null;
      }
      case 'repeat': {
        while (true) {
          adimSay(ctx, n.line);
          var benv = makeEnv(env);
          r = execBlock(n.govde, benv, ctx);
          if (r && r.brk) break;
          if (r) return r;
          if (isTruthy(evalExpr(n.kosul, benv, ctx))) break;
        }
        return null;
      }
      case 'fornum': {
        var bas = sayiYap(evalExpr(n.basla, env, ctx), n.line, 'for');
        var sinir = sayiYap(evalExpr(n.sinir, env, ctx), n.line, 'for');
        var ad = n.adim ? sayiYap(evalExpr(n.adim, env, ctx), n.line, 'for') : 1;
        if (ad === 0) throw luaErr('For adımı sıfır olamaz', n.line);
        var v = bas;
        var guard = 0;
        while (ad > 0 ? v <= sinir : v >= sinir) {
          if (++guard > ADIM_SINIRI + 5) throw luaErr('Adım sınırı aşıldı (' + ADIM_SINIRI + ')', n.line);
          adimSay(ctx, n.line);
          var fenv = makeEnv(env); envDefine(fenv, n.ad, v);
          r = execBlock(n.govde, fenv, ctx);
          if (r && r.brk) break;
          if (r) return r;
          v += ad;
        }
        return null;
      }
    }
    return null;
  }

  /* ============ rowl.* API ve yerleşikler ============ */
  function builtin(fn) { return { __builtin: true, fn: fn }; }
  function degiskenId(adi, ctx) {
    var s = hasS();
    if (s && Array.isArray(s.vars)) {
      var bul = s.vars.find(function (v) { return v.id === adi || v.name === adi; });
      if (bul) return bul.id;
    }
    return adi;
  }
  function varsVarsayilan() {
    var o = {}, s = hasS();
    if (s && Array.isArray(s.vars)) s.vars.forEach(function (v) { try { o[v.id] = JSON.parse(JSON.stringify(v.v)); } catch (e) { o[v.id] = v.v; } });
    return o;
  }
  function sahneBul(hedef) {
    var s = hasS(); if (!s || !s.scenes || hedef === null || hedef === undefined) return null;
    var h = String(hedef);
    if (s.scenes[h]) return h;
    var anahtar = Object.keys(s.scenes).find(function (k) { return s.scenes[k].title === h; });
    return anahtar || null;
  }
  function yerlesik(ctx) {
    var rowl = lt();
    function rowlBuiltin(ad, fn) { ltSet(rowl, ad, builtin(fn)); }
    rowlBuiltin('var_get', function (args) {
      var ad = args[0] === null || args[0] === undefined ? '' : String(args[0]);
      var id = degiskenId(ad, ctx);
      if (ctx.vars && Object.prototype.hasOwnProperty.call(ctx.vars, id)) return toLua(ctx.vars[id]);
      if (ctx.vars && Object.prototype.hasOwnProperty.call(ctx.vars, ad)) return toLua(ctx.vars[ad]);
      return null;
    });
    rowlBuiltin('var_set', function (args, c) {
      var ad = args[0] === null || args[0] === undefined ? '' : String(args[0]);
      var id = degiskenId(ad, c);
      var deger = toJs(args.length > 1 ? args[1] : null);
      if (!c.vars) c.vars = {};
      var once = c.vars[id];
      c.vars[id] = deger;
      c.changes[id] = deger;
      var s = hasS();
      var tanimli = s && Array.isArray(s.vars) && s.vars.some(function (v) { return v.id === id; });
      if (!tanimli && (!s || !Array.isArray(s.vars))) { /* bilinmeyen de olsa çalış; yalnız uyar */ }
      else if (!tanimli) c.outputs.push('Uyarı: tanımlı olmayan değişken ayarlandı: ' + ad);
      return args.length > 1 ? args[1] : null;
    });
    rowlBuiltin('notify', function (args, c) {
      var m = luaStr(args[0]);
      c.outputs.push(m);
      gLog((c.scriptName ? c.scriptName + ': ' : '') + m, 'info');
      try { if (typeof toast === 'function') toast(m); } catch (e) { }
      return null;
    });
    rowlBuiltin('goto', function (args, c) {
      var sid = sahneBul(args[0]);
      if (!sid) throw luaErr('Sahne bulunamadı: ' + luaStr(args[0]), c.line);
      c.pendingGoto = sid;
      var s = hasS();
      c.outputs.push('Sahneye git: ' + (s && s.scenes[sid] ? s.scenes[sid].title : sid));
      return null;
    });
    rowlBuiltin('play_sfx', function (args, c) {
      var ad = luaStr(args[0]); var kanal = args[1] ? luaStr(args[1]) : 'sfx';
      var sesVar = false;
      try { if (W.ROWL && W.ROWL.ses && typeof W.ROWL.ses.cal === 'function') { W.ROWL.ses.cal(ad, kanal); sesVar = true; } } catch (e) { }
      c.outputs.push('Ses: ' + ad + (sesVar ? '' : ' (ses motoru yok, benzetim)'));
      gLog((c.scriptName ? c.scriptName + ': ' : '') + 'Ses çalındı: ' + ad, 'info');
      return null;
    });
    rowlBuiltin('wait', function (args, c) {
      var sn = args[0] === null || args[0] === undefined ? 0 : Number(args[0]) || 0;
      if (!(sn > 0)) sn = 0;
      c.bekleToplam = (c.bekleToplam || 0) + sn;
      c.outputs.push('Bekle ' + sn + ' sn');
      /* Oyunda: akışı süre boyunca durdur (OY.st.wait deseni + _bekleFxUntil). Betik adımları aynı anda
         çalışmaya devam eder; süre dolunca bekleme kalkar, otomatik ilerleme varsa sürer. */
      if (sn > 0) {
        var oy = c.OY || null;
        try { if (!oy && typeof OY !== 'undefined') oy = OY; } catch (e) { }
        if (oy && oy.st) {
          var simdi = Date.now();
          var baslangic = Math.max(simdi, oy._bekleFxUntil || 0);
          oy._bekleFxUntil = baslangic + Math.round(sn * 1000);
          if (!oy.st.wait) oy.st.wait = '__betik_bekle';
          try { clearTimeout(oy._betikBekleT); } catch (e) { }
          var kalan = Math.max(0, oy._bekleFxUntil - simdi);
          oy._betikBekleT = setTimeout(function () {
            oy._betikBekleT = null;
            try {
              if (oy.st && oy.st.wait === '__betik_bekle') oy.st.wait = null;
              if (typeof oy.queueAuto === 'function') oy.queueAuto();
            } catch (e) { }
          }, kalan);
        }
      }
      return null;
    });
    rowlBuiltin('on', function (args, c) {
      var ad = luaStr(args[0]); var fn = args[1];
      if (!fn || !(fn.__fn || fn.__builtin)) throw luaErr('rowl.on ikinci argüman işlev olmalı', c.line);
      var varMi = ROWL_ON.some(function (h) { return h.ad === ad && h.fn === fn && h.script === (c.scriptName || ''); });
      if (!varMi) ROWL_ON.push({ ad: ad, fn: fn, script: c.scriptName || '' });
      c.outputs.push('Olay kaydedildi: ' + ad);
      return null;
    });
    rowlBuiltin('scene', function (args, c) {
      if (c.sceneId) return c.sceneId;
      try { if (typeof OY !== 'undefined' && OY && OY.st && OY.st.sid) return OY.st.sid; } catch (e) { }
      try { if (typeof U !== 'undefined' && U && U.scene) return U.scene; } catch (e) { }
      return null;
    });
    var mathT = lt();
    [['floor', function (a) { return Math.floor(sayiYap(a[0], 1)); }], ['ceil', function (a) { return Math.ceil(sayiYap(a[0], 1)); }], ['abs', function (a) { return Math.abs(sayiYap(a[0], 1)); }], ['min', function (a) { return Math.min.apply(null, a.map(function (x) { return sayiYap(x, 1); })); }], ['max', function (a) { return Math.max.apply(null, a.map(function (x) { return sayiYap(x, 1); })); }]].forEach(function (p) { ltSet(mathT, p[0], builtin(function (a) { return p[1](a); })); });
    var stringT = lt();
    ltSet(stringT, 'upper', builtin(function (a) { return luaStr(a[0]).toLocaleUpperCase('tr'); }));
    ltSet(stringT, 'lower', builtin(function (a) { return luaStr(a[0]).toLocaleLowerCase('tr'); }));
    ltSet(stringT, 'len', builtin(function (a) { return luaStr(a[0]).length; }));
    ltSet(stringT, 'format', builtin(function (a) {
      var fmt = luaStr(a[0]), ix = 1;
      return fmt.replace(/%[sd]/g, function (m) { var v = a[ix++]; if (v === undefined) return m; return m === '%d' ? String(Math.trunc(Number(v) || 0)) : luaStr(v); }).replace(/%%/g, '%');
    }));
    ltSet(stringT, 'sub', builtin(function (a) {
      var s3 = luaStr(a[0]); var b = Math.trunc(Number(a[1]) || 1); var e = a[2] === null || a[2] === undefined ? -1 : Math.trunc(Number(a[2]));
      var bas = b > 0 ? b - 1 : Math.max(0, s3.length + b); var son = e >= 0 ? e : s3.length + e + 1;
      return s3.slice(bas, son);
    }));
    var tableT = lt();
    ltSet(tableT, 'insert', builtin(function (a) { var t = a[0]; if (!t || !t.__lt) return null; if (a.length >= 3) ltSet(t, a[1], a[2]); else ltSet(t, ltLen(t) + 1, a[1]); return null; }));
    ltSet(tableT, 'remove', builtin(function (a) { var t = a[0]; if (!t || !t.__lt) return null; var ix = a[1] === null || a[1] === undefined ? ltLen(t) : Math.trunc(Number(a[1])); var v = ltGet(t, ix); for (var i = ix; i < ltLen(t); i++) ltSet(t, i, ltGet(t, i + 1)); ltSet(t, ltLen(t), null); return v; }));
    ltSet(tableT, 'concat', builtin(function (a) { var t = a[0]; var sep = a[1] ? luaStr(a[1]) : ''; var parca = []; for (var i = 1; i <= ltLen(t); i++) parca.push(luaStr(ltGet(t, i))); return parca.join(sep); }));
    var g = {
      print: builtin(function (args, c) { var m = args.map(luaStr).join('\t'); c.outputs.push(m); gLog((c.scriptName ? c.scriptName + ': ' : '') + m, 'info'); return null; }),
      tostring: builtin(function (a) { return luaStr(a[0]); }),
      tonumber: builtin(function (a) { var n = Number(a[0]); return isNaN(n) ? null : n; }),
      type: builtin(function (a) { return luaTip(a[0]); }),
      pairs: builtin(function (a) { return a[0] && a[0].__lt ? a[0] : lt(); }),
      ipairs: builtin(function (a) { return a[0] && a[0].__lt ? a[0] : lt(); }),
      error: builtin(function (a, c) { throw luaErr(luaStr(a[0]), c.line); }),
      /* Türkçe takma ad: örnek betikteki bildir("...") = rowl.notify("...") (data.js tohumu bildir kullanıyor) */
      bildir: ltGet(rowl, 'notify'),
      rowl: rowl, math: mathT, string: stringT, table: tableT
    };
    return g;
  }
  var ROWL_ON = [];
  function yeniCtx(opts) {
    opts = opts || {};
    var ctx = {
      steps: 0, limit: ADIM_SINIRI, depth: 0, line: 1,
      vars: opts.vars || null,
      OY: opts.OY || null,
      sceneId: opts.sceneId || null,
      scriptName: opts.scriptName || '',
      outputs: [], changes: {}, pendingGoto: null, kok: null
    };
    if (!ctx.vars) {
      var oy = opts.OY;
      try { if (!oy && typeof OY !== 'undefined') oy = OY; } catch (e) { }
      if (oy && oy.st && oy.st.vars) ctx.vars = oy.st.vars;
      else ctx.vars = varsVarsayilan();
    }
    return ctx;
  }
  function runChunk(code, ctx) {
    var ast;
    try { ast = parse(code); }
    catch (e) { if (e && e.luaErr) return { ok: false, error: { line: e.line || 1, msg: e.message }, values: [], globals: {} }; throw e; }
    var kok = makeEnv(null); ctx.kok = kok;
    var y = yerlesik(ctx);
    Object.keys(y).forEach(function (k) { envDefine(kok, k, y[k]); });
    var chunkEnv = makeEnv(kok);
    try {
      var res = execBlock(ast, chunkEnv, ctx);
      return { ok: true, values: res && res.ret ? res.ret : [], globals: kok.vars, steps: ctx.steps };
    } catch (e) {
      if (e && e.luaErr) return { ok: false, error: { line: e.line || ctx.line || 1, msg: e.message }, values: [], globals: kok.vars, steps: ctx.steps };
      return { ok: false, error: { line: ctx.line || 1, msg: e && e.message ? e.message : String(e) }, values: [], globals: kok.vars, steps: ctx.steps };
    }
  }
  function calistirKod(code, opts) {
    var ctx = yeniCtx(opts || {});
    var r = runChunk(code, ctx);
    return { ok: r.ok, error: r.error || null, values: r.values, outputs: ctx.outputs.slice(), changes: ctx.changes, vars: ctx.vars, steps: ctx.steps, pendingGoto: ctx.pendingGoto, ctx: ctx };
  }
  function lintKod(code) {
    var toks = null, asErr = null;
    try { parse(code); } catch (e) { asErr = { line: (e && e.line) || 1, msg: e && e.message ? e.message : String(e) }; }
    try { toks = lex(code); } catch (e) { toks = null; }
    var bilinmeyen = [];
    if (toks) {
      for (var i = 0; i < toks.length - 2; i++) {
        if (toks[i].t === 'id' && toks[i].v === 'rowl' && toks[i + 1].t === 'op' && toks[i + 1].v === '.' && toks[i + 2].t === 'id') {
          var ad = toks[i + 2].v;
          if (ROWL_API.indexOf(ad) < 0 && !bilinmeyen.some(function (b) { return b.ad === ad; })) bilinmeyen.push({ ad: ad, line: toks[i].line });
        }
      }
    }
    return { ok: !asErr, error: asErr, bilinmeyen: bilinmeyen };
  }

  /* ============ Blok betik verisi ve Lua üretimi ============ */
  var BLOK_TIPLERI = [
    { t: 'eger', ad: 'Eğer' }, { t: 'ayarla', ad: 'Değişkeni ayarla' }, { t: 'artir', ad: 'Artır' },
    { t: 'git', ad: 'Sahneye git' }, { t: 'bildir', ad: 'Bildirim' }, { t: 'bekle', ad: 'Bekle' }, { t: 'tekrarla', ad: 'Tekrarla' }
  ];
  function blokAdi(t) { var b = BLOK_TIPLERI.find(function (x) { return x.t === t; }); return b ? b.ad : t; }
  function yeniBlokId() { try { if (typeof nid === 'function') return nid('bb'); } catch (e) { } return 'bb' + Math.random().toString(36).slice(2, 8); }
  function yeniBlok(t) {
    var s = hasS();
    var ilkVar = s && Array.isArray(s.vars) && s.vars[0] ? s.vars[0].id : '';
    var ilkSahne = s && s.scenes ? (s.start || Object.keys(s.scenes)[0] || '') : '';
    var b = { id: yeniBlokId(), t: t };
    if (t === 'eger') { b.kosulVar = ilkVar; b.kosulOp = '>='; b.kosulDeger = '1'; b.ic = []; b.dis = []; }
    else if (t === 'ayarla') { b.var = ilkVar; b.deger = '1'; }
    else if (t === 'artir') { b.var = ilkVar; b.miktar = 1; }
    else if (t === 'git') { b.sahne = ilkSahne; }
    else if (t === 'bildir') { b.metin = 'Merhaba'; }
    else if (t === 'bekle') { b.sure = 1; }
    else if (t === 'tekrarla') { b.adet = 3; b.govde = []; }
    return b;
  }
  function luaLiteral(deger) {
    var d = String(deger === undefined || deger === null ? '' : deger).trim();
    if (/^-?\d+(\.\d+)?$/.test(d)) return d;
    if (d === 'true' || d === 'false') return d;
    return JSON.stringify(d);
  }
  function blokOpLua(op) { return ({ '=': '==', '!=': '~=', '==': '==', '~=': '~=' }[op]) || op || '=='; }
  var _tekrarSayac = 0;
  function blokListeLua(liste, girinti) {
    var pad = '  '.repeat(girinti || 0), satirlar = [];
    (liste || []).forEach(function (b) {
      if (!b || !b.t) return;
      if (b.t === 'eger') {
        satirlar.push(pad + 'if rowl.var_get(' + JSON.stringify(String(b.kosulVar || '')) + ') ' + blokOpLua(b.kosulOp || '==') + ' ' + luaLiteral(b.kosulDeger) + ' then');
        satirlar = satirlar.concat(blokListeLua(b.ic || [], (girinti || 0) + 1));
        if ((b.dis || []).length) { satirlar.push(pad + 'else'); satirlar = satirlar.concat(blokListeLua(b.dis, (girinti || 0) + 1)); }
        satirlar.push(pad + 'end');
      } else if (b.t === 'ayarla') {
        satirlar.push(pad + 'rowl.var_set(' + JSON.stringify(String(b.var || '')) + ', ' + luaLiteral(b.deger) + ')');
      } else if (b.t === 'artir') {
        var m = Number(b.miktar); if (isNaN(m)) m = 1;
        satirlar.push(pad + 'rowl.var_set(' + JSON.stringify(String(b.var || '')) + ', (rowl.var_get(' + JSON.stringify(String(b.var || '')) + ') or 0) + ' + m + ')');
      } else if (b.t === 'git') {
        satirlar.push(pad + 'rowl.goto(' + JSON.stringify(String(b.sahne || '')) + ')');
      } else if (b.t === 'bildir') {
        satirlar.push(pad + 'rowl.notify(' + JSON.stringify(String(b.metin || '')) + ')');
      } else if (b.t === 'bekle') {
        var sn = Number(b.sure); if (isNaN(sn) || sn < 0) sn = 0;
        satirlar.push(pad + 'rowl.wait(' + sn + ')');
      } else if (b.t === 'tekrarla') {
        var adet = Math.trunc(Number(b.adet)); if (isNaN(adet) || adet < 0) adet = 0;
        _tekrarSayac++; var dv = '_tekrar' + _tekrarSayac;
        satirlar.push(pad + 'for ' + dv + ' = 1, ' + adet + ' do');
        satirlar = satirlar.concat(blokListeLua(b.govde || [], (girinti || 0) + 1));
        satirlar.push(pad + 'end');
      }
    });
    return satirlar;
  }
  function blokToLua(bloks) {
    _tekrarSayac = 0;
    var satirlar = ['-- Blok betikten üretildi (düzenlenmez; bloklar saklanır)'];
    satirlar = satirlar.concat(blokListeLua(bloks || [], 0));
    return satirlar.join('\n') + '\n';
  }
  function blokBul(liste, id) {
    var found = null;
    function tara(lst, yol) {
      if (found) return;
      lst = lst || [];
      for (var i = 0; i < lst.length; i++) {
        var b = lst[i];
        if (b.id === id) { found = { blok: b, liste: lst, index: i, yol: yol }; return; }
        if (b.ic) tara(b.ic, b.id + ':ic');
        if (b.dis) tara(b.dis, b.id + ':dis');
        if (b.govde) tara(b.govde, b.id + ':govde');
        if (found) return;
      }
    }
    tara(liste, '');
    return found;
  }
  function yolListesi(sc, yol) {
    sc = sc || {}; var liste = Array.isArray(sc.bloks) ? sc.bloks : (sc.bloks = []);
    if (!yol) return liste;
    var parca = String(yol).split(':'); var bid = parca[0], alan = parca[1];
    var bul = blokBul(liste, bid);
    if (!bul || !bul.blok) return null;
    if (alan === 'ic') { if (!Array.isArray(bul.blok.ic)) bul.blok.ic = []; return bul.blok.ic; }
    if (alan === 'dis') { if (!Array.isArray(bul.blok.dis)) bul.blok.dis = []; return bul.blok.dis; }
    if (alan === 'govde') { if (!Array.isArray(bul.blok.govde)) bul.blok.govde = []; return bul.blok.govde; }
    return liste;
  }

  /* ============ Betik durumu, örnek modlar, şemalar ============ */
  var DURUM = {};
  function durumYaz(scId, durum, mesaj, satir) {
    if (!scId) return;
    DURUM[scId] = { durum: durum, mesaj: mesaj || '', satir: satir || null, zaman: Date.now() };
    try { betikRozetleri(); } catch (e) { }
  }
  function durumOku(scId, code) {
    var kayitli = DURUM[scId] || null;
    if (code !== undefined) {
      var ln = lintKidSafe(code);
      if (ln && ln.error) return { durum: 'hata', mesaj: ln.error.msg, satir: ln.error.line, zaman: kayitli ? kayitli.zaman : null };
    }
    if (kayitli) return kayitli;
    return { durum: 'hazir', mesaj: '', satir: null };
  }
  function lintKidSafe(code) { try { return lintKod(code); } catch (e) { return null; } }
  var ORNEK_MODLAR = [
    { id: 'ornek.yeni-sonlar', ad: 'Yeni Sonlar (örnek)', surum: '1.0.0', tur: 'İçerik modu', aciklama: 'Ek sahne paketi: fırtına dinince kısa bir son sahnesi ekler.', etkin: false },
    { id: 'ornek.tasarim', ad: 'Kıyı Tasarımı (örnek)', surum: '0.3.0', tur: 'İçerik modu', aciklama: 'Arka plan ve yazı tipi önerileri içeren örnek paket.', etkin: false }
  ];
  function modsEnsure(s) {
    s = s || hasS(); if (!s) return [];
    if (!Array.isArray(s.mods)) { try { s.mods = JSON.parse(JSON.stringify(ORNEK_MODLAR)); } catch (e) { s.mods = ORNEK_MODLAR.slice(); } }
    return s.mods;
  }
  function scriptSekil(sc) {
    if (!sc || typeof sc !== 'object') return sc;
    if (sc.mode !== 'blok') sc.mode = 'lua';
    if (!Array.isArray(sc.bloks)) sc.bloks = [];
    if (typeof sc.code !== 'string') sc.code = '';
    return sc;
  }
  function scriptBul(id) { var s = hasS(); return s && Array.isArray(s.scripts) ? s.scripts.find(function (x) { return x.id === id; }) : null; }
  function scriptKodu(sc) { if (!sc) return ''; scriptSekil(sc); return sc.mode === 'blok' ? blokToLua(sc.bloks || []) : (sc.code || ''); }

  function semaListesi() {
    var out = [], gorulen = {};
    function ekle(tip, ad, def, alanlar) {
      if (!tip || gorulen[tip]) return; gorulen[tip] = 1;
      var fields = [];
      if (alanlar) fields = alanlar;
      else if (def && typeof def === 'object') Object.keys(def).forEach(function (k) {
        var v = def[k]; var tp = typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'float') : typeof v === 'string' ? 'string' : 'string';
        var f = { name: k, type: tp }; if (v !== undefined) f['default'] = v; fields.push(f);
      });
      out.push({ type: tip, ad: ad, object: { format: 'rowl.component-schema/1', type: tip, version: 1, label: ad, fields: fields } });
    }
    try {
      var defs = null, meta = null;
      try { defs = COMP_DEF; } catch (e) { }
      try { meta = COMP_META; } catch (e) { }
      var MAP = { kamera: ['rowl.camera', 'Kamera'], gecis: ['rowl.transition', 'Geçiş'], ses: ['rowl.sound', 'Ses'], betik: ['rowl.script', 'Betik'], efekt: ['rowl.effect', 'Efekt'], video: ['rowl.video', 'Video'], resim: ['rowl.sprite', 'Resim'], karakter: ['rowl.character', 'Karakter'], metin: ['rowl.text', 'Metin'], animasyon: ['rowl.animation', 'Animasyon'], tikla: ['rowl.click', 'Tıklanınca'], kutu: ['rowl.dialogue_box', 'Konuşma kutusu'] };
      if (defs) Object.keys(defs).forEach(function (k) { var m = MAP[k] || ['rowl.' + k, k]; var req = meta && meta[k] && meta[k].desc ? [{ name: 'aciklama', type: 'string', 'default': meta[k].desc }] : []; ekle(m[0], m[1], defs[k], null); void req; });
    } catch (e) { }
    ekle('rowl.transform', 'Konum ve boyut', null, [{ name: 'position', type: 'vec2' }, { name: 'size', type: 'vec2' }, { name: 'scale', type: 'float', 'default': 1 }, { name: 'rotation', type: 'float', 'default': 0 }, { name: 'layer', type: 'int', 'default': 0 }]);
    ekle('rowl.dialogue', 'Diyalog', null, [{ name: 'speaker', type: 'string' }, { name: 'lines', type: 'list<text>' }, { name: 'typewriter_enabled', type: 'bool', 'default': true }, { name: 'text_speed', type: 'float', 'default': 30 }, { name: 'auto_advance', type: 'bool', 'default': false }]);
    ekle('rowl.choice', 'Seçim', null, [{ name: 'options', type: 'list' }, { name: 'options[].text', type: 'text' }, { name: 'options[].to', type: 'ref:scene' }, { name: 'options[].when', type: 'string' }, { name: 'options[].if_false', type: 'enum', 'default': 'hidden' }]);
    ekle('rowl.music', 'Müzik', null, [{ name: 'track', type: 'asset:audio' }, { name: 'transition', type: 'enum', 'default': 'fade' }, { name: 'loop', type: 'bool', 'default': true }]);
    ekle('rowl.set_variables', 'Değişken işlemleri', null, [{ name: 'ops', type: 'list' }, { name: 'ops[].var', type: 'ref:variable' }, { name: 'ops[].op', type: 'enum', 'default': 'set' }, { name: 'ops[].value', type: 'string' }]);
    ekle('rowl.variables', 'Değişkenler', null, [{ name: 'id', type: 'string' }, { name: 'name', type: 'string' }, { name: 'type', type: 'enum', 'default': 'int' }, { name: 'default', type: 'string' }, { name: 'scope', type: 'enum', 'default': 'game' }]);
    return out;
  }

  /* ============ Betik çalıştırma (olay ve editör) ============ */
  var UI = { sekme: 'betik', sema: 'rowl.script', modSecili: 'ornek.yeni-sonlar', hedefYol: '', hedefScid: '', sonCikti: null };
  var _sonSahne = null;
  function varsEsleTablodan(tabLua, ctx) {
    if (!tabLua || !tabLua.__lt || !ctx.vars) return;
    Object.keys(tabLua.d).forEach(function (k) {
      var id = degiskenId(k, ctx);
      var v = toJs(tabLua.d[k]);
      var bosNesne = function (x) { return !!x && typeof x === 'object' && Object.keys(x).length === 0; };
      var once = ctx.vars[id];
      if (bosNesne(once) && bosNesne(v)) return; /* boş liste ile boş tablo aynı */
      if (JSON.stringify(once) !== JSON.stringify(v)) { ctx.vars[id] = v; ctx.changes[id] = v; }
    });
  }
  function betikCalistir(sc, opts) {
    opts = opts || {};
    if (!sc) return { ok: false, error: { line: 1, msg: 'Betik bulunamadı' }, outputs: [] };
    scriptSekil(sc);
    var code = scriptKodu(sc);
    var ctx = yeniCtx({ OY: opts.OY, vars: opts.vars, sceneId: opts.sceneId || null, scriptName: sc.name || 'betik' });
    var r = runChunk(code, ctx);
    var sonuc = { ok: r.ok, error: r.error || null, values: r.values || [], outputs: ctx.outputs.slice(), changes: ctx.changes, vars: ctx.vars, steps: ctx.steps, pendingGoto: ctx.pendingGoto, ctx: ctx };
    if (!r.ok) {
      durumYaz(sc.id, 'hata', (r.error && r.error.msg) || 'Hata', r.error && r.error.line);
      gLog((sc.name || 'Betik') + ' satır ' + ((r.error && r.error.line) || 1) + ': ' + ((r.error && r.error.msg) || 'Hata'), 'err');
      return sonuc;
    }
    var fnAdi = opts.fnName || '';
    var cagriGerek = opts.olay || fnAdi || opts.donenIslevVarsTablo;
    if (cagriGerek) {
      var fnVal = null, fnKaynagi = null;
      if (fnAdi) { fnVal = r.globals && r.globals[fnAdi] !== undefined ? r.globals[fnAdi] : null; if (fnVal) fnKaynagi = 'adi'; }
      if (!fnVal && r.values && r.values[0] && r.values[0].__fn) { fnVal = r.values[0]; fnKaynagi = 'donus'; }
      if (!fnVal && fnAdi) {
        sonuc.ok = false; sonuc.error = { line: 1, msg: 'İşlev bulunamadı: ' + fnAdi };
        durumYaz(sc.id, 'hata', sonuc.error.msg, 1);
        gLog((sc.name || 'Betik') + ': işlev bulunamadı ' + fnAdi, 'err');
        return sonuc;
      }
      if (fnVal) {
        var arglar = Array.isArray(opts.args) ? opts.args.slice() : [];
        var syncTab = opts.syncVarsTable || null;
        // Dönen işlev (ör. fener.lua'daki lamba_yak) değişken tablosunu ilk argüman alır;
        // yaptığı yazımlar sonra değişkenlere geri eşitlenir. Adıyla bulunan işlev
        // (ör. sahne_basla) olay argümanını alır (sahne kimliği / satır tablosu).
        if (fnKaynagi === 'donus' && (opts.olay || opts.donenIslevVarsTablo)) {
          if (!syncTab) {
            syncTab = lt();
            var s0 = hasS();
            if (s0 && Array.isArray(s0.vars) && ctx.vars) s0.vars.forEach(function (v) { ltSet(syncTab, v.id, toLua(ctx.vars[v.id])); });
            if (ctx.vars) Object.keys(ctx.vars).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(syncTab.d, k)) ltSet(syncTab, k, toLua(ctx.vars[k])); });
          }
          arglar = [syncTab].concat(arglar);
        }
        try {
          var cagri = callFnValues(fnVal, arglar, ctx, 1);
          sonuc.values = cagri;
          if (syncTab) varsEsleTablodan(syncTab, ctx);
          sonuc.outputs = ctx.outputs.slice(); sonuc.changes = ctx.changes; sonuc.pendingGoto = ctx.pendingGoto;
        } catch (e) {
          var ln = (e && e.line) || ctx.line || 1;
          sonuc.ok = false; sonuc.error = { line: ln, msg: e && e.message ? e.message : String(e) };
          durumYaz(sc.id, 'hata', sonuc.error.msg, ln);
          gLog((sc.name || 'Betik') + ' satır ' + ln + ': ' + sonuc.error.msg, 'err');
          return sonuc;
        }
      }
    }
    durumYaz(sc.id, 'calisti', '', null);
    if (opts.olay && ctx.pendingGoto) {
      var hedef = ctx.pendingGoto;
      var oy = opts.OY || ctx.OY;
      try { if (!oy && typeof OY !== 'undefined') oy = OY; } catch (e) { }
      if (oy && typeof oy.git === 'function') setTimeout(function () { try { oy.git(hedef); } catch (e) { } }, 0);
    }
    return sonuc;
  }
  function betikBilesenleri(sid) {
    var s = hasS(); if (!s || !s.scenes || !s.scenes[sid]) return [];
    var out = [];
    var sahneObj = s.scenes[sid];
    var sceneComps = [];
    try { if (typeof ensureSceneComps === 'function') sceneComps = ensureSceneComps(sahneObj) || []; } catch (e) { sceneComps = sahneObj.comps || []; }
    (sceneComps || []).forEach(function (c) { if (c && c.t === 'betik') out.push({ c: c, sahip: 'sahne' }); });
    var objs = [];
    try { if (typeof ensureObjs === 'function') objs = ensureObjs(sid) || []; } catch (e) { objs = sahneObj.objs || []; }
    (objs || []).forEach(function (o) {
      var gizli = false;
      try { if (typeof hiddenUp === 'function') gizli = hiddenUp(o, sid); } catch (e) { }
      if (gizli) return;
      ((o && o.comps) || []).forEach(function (c) { if (c && c.t === 'betik') out.push({ c: c, sahip: o.name || 'nesne' }); });
    });
    return out;
  }
  function olayEsle(olay, c) {
    var ev = String((c && c.event) || 'giris');
    return ev === olay;
  }
  var OLAY_KARSILIGI = { giris: ['scene.enter', 'rowl.scene.enter', 'sahne.giris'], cikis: ['scene.exit', 'rowl.scene.exit', 'sahne.cikis'], satir: ['story.line_shown', 'rowl.line_shown', 'satir'], secim: ['story.choice_made', 'rowl.choice_made', 'secim'] };
  function rowlOnDagit(sid, olay, oy, ek) {
    var adlar = OLAY_KARSILIGI[olay] || [];
    if (!adlar.length || !ROWL_ON.length) return;
    ROWL_ON.filter(function (h) { return adlar.indexOf(h.ad) >= 0; }).forEach(function (h) {
      var args;
      if (olay === 'satir' && ek && ek.b) args = [toLua({ id: ek.b.id || '', tur: ek.b.t || '', metin: ek.b.text || '', sahne: sid })];
      else if (olay === 'secim' && ek && ek.b) args = [toLua({ id: ek.b.id || '', metin: (ek.o && ek.o.text) || '', hedef: (ek.o && ek.o.to) || '', sahne: sid })];
      else args = [String(sid)];
      try {
        var ctx = yeniCtx({ OY: oy, sceneId: sid, scriptName: h.script || 'betik' });
        callFnValues(h.fn, args, ctx, 1);
        if (ctx.pendingGoto && oy && typeof oy.git === 'function') { var hg = ctx.pendingGoto; setTimeout(function () { try { oy.git(hg); } catch (e) { } }, 0); }
      } catch (e) { var ln = (e && e.line) || 1; gLog((h.script || 'Betik') + ' satır ' + ln + ': ' + (e && e.message ? e.message : e), 'err'); }
    });
  }
  function senaryoCalistir(sid, olay, oy, ek) {
    if (!sid) return;
    ek = ek || {};
    var liste = betikBilesenleri(sid).filter(function (x) { return olayEsle(olay, x.c); });
    liste.forEach(function (x) {
      var sc = scriptBul(x.c.script);
      if (!sc) return;
      var args = [];
      if (olay === 'giris' || olay === 'cikis' || olay === 'tiklama') args = [String(sid)];
      else if (olay === 'satir' && ek.b) args = [toLua({ id: ek.b.id || '', tur: ek.b.t || '', metin: ek.b.text || '', sahne: sid, konusan: ek.b.who || '' })];
      else if (olay === 'secim' && ek.b) args = [toLua({ id: ek.b.id || '', metin: (ek.o && ek.o.text) || '', hedef: (ek.o && ek.o.to) || '', sahne: sid })];
      // Adıyla bulunan işlev olay argümanını alır; dönen işlev değişken tablosunu
      // ilk argüman alır ve yazımları değişkenlere geri eşitlenir (betikCalistir içinde).
      betikCalistir(sc, { OY: oy, olay: olay, fnName: x.c.fn || '', args: args, sceneId: sid });
    });
    rowlOnDagit(sid, olay, oy, ek);
  }
  function sahneKimligiBul(bid, oy) {
    try { if (oy && oy.st && oy.st.sid) return oy.st.sid; } catch (e) { }
    var s = hasS();
    if (s && s.scenes) { var k = Object.keys(s.scenes).find(function (x) { return (s.scenes[x].blocks || []).some(function (b) { return b.id === bid; }); }); if (k) return k; }
    try { if (typeof U !== 'undefined' && U && U.scene) return U.scene; } catch (e) { }
    return null;
  }

  /* ============ Tarayıcı kancaları ============ */
  function kancaKayit() {
    if (!W.ROWL || typeof W.ROWL.kanca !== 'function') return;
    W.ROWL.kanca('sahneGiris', function (sid, oyArg) {
      var oy = oyArg || null;
      try { if (!oy && typeof OY !== 'undefined') oy = OY; } catch (e) { }
      if (_sonSahne && _sonSahne !== sid) senaryoCalistir(_sonSahne, 'cikis', oy, {});
      _sonSahne = sid;
      senaryoCalistir(sid, 'giris', oy, {});
    });
    W.ROWL.kanca('satir', function (b, oyArg) {
      var oy = oyArg || null;
      try { if (!oy && typeof OY !== 'undefined') oy = OY; } catch (e) { }
      senaryoCalistir(sahneKimligiBul(b && b.id, oy), 'satir', oy, { b: b });
    });
    W.ROWL.kanca('secim', function (b, o, oyArg) {
      var oy = oyArg || null;
      try { if (!oy && typeof OY !== 'undefined') oy = OY; } catch (e) { }
      senaryoCalistir(sahneKimligiBul(b && b.id, oy), 'secim', oy, { b: b, o: o });
    });
    W.ROWL.kanca('linter', function (sArg) {
      var out = []; var s = sArg || hasS(); if (!s || !Array.isArray(s.scripts)) return out;
      s.scripts.forEach(function (sc) {
        scriptSekil(sc);
        var kod = scriptKodu(sc);
        var ln = lintKod(kod);
        if (ln.error) out.push({ seviye: 'hata', metin: '"' + sc.name + '" satır ' + ln.error.line + ': ' + ln.error.msg, ikon: 'code' });
        ln.bilinmeyen.forEach(function (b) { out.push({ seviye: 'uyari', metin: '"' + sc.name + '" satır ' + b.line + ': bilinmeyen işlev rowl.' + b.ad, ikon: 'warn' }); });
      });
      return out;
    });
    W.ROWL.kanca('normalize', function (sArg) {
      var s = sArg || hasS(); if (!s) return;
      if (!Array.isArray(s.scripts)) s.scripts = [];
      s.scripts.forEach(scriptSekil);
      modsEnsure(s);
    });
    W.ROWL.kanca('ornek', function (sArg) {
      var s = sArg || hasS(); if (!s) return;
      if (!Array.isArray(s.scripts)) s.scripts = [];
      modsEnsure(s);
      if (!s.scripts.some(function (x) { return x.name === 'blok-ornek.lua'; })) {
        s.scripts.push({
          id: 'sc-blok-ornek', name: 'blok-ornek.lua', mode: 'blok', code: '',
          bloks: [
            { id: 'bb-ornek1', t: 'eger', kosulVar: 'guven', kosulOp: '>=', kosulDeger: '2', ic: [{ id: 'bb-ornek2', t: 'bildir', metin: 'Nuri sana güveniyor.' }], dis: [{ id: 'bb-ornek3', t: 'bildir', metin: 'Önce güven kazan.' }] },
            { id: 'bb-ornek4', t: 'artir', var: 'merak', miktar: 1 }
          ]
        });
      }
    });
    W.ROWL.kanca('ara', function (sorgu) {
      var q = String(sorgu || '').toLocaleLowerCase('tr');
      if (q.indexOf('betik') < 0 && q.indexOf('lua') < 0 && q.indexOf('blok') < 0) return [];
      return [{ ad: 'Betik panelini aç', ikon: 'code', calistir: function () { try { if (W.DOCK && W.DOCK.openPanel) W.DOCK.openPanel('betik'); } catch (e) { } } }];
    });
  }

  /* ============ Editör paneli (paneller2'den çağrılır) ============ */
  function durumPillHtml(sc, kod) {
    var st = durumOku(sc.id, kod);
    var metin, cls = 'hazir';
    if (st.durum === 'hata') { metin = 'Hata' + (st.satir ? ' · satır ' + st.satir : ''); cls = 'hata'; }
    else if (st.durum === 'calisti') { metin = 'Çalıştı'; cls = 'calisti'; }
    else metin = 'Hazır';
    var ipucu = st.mesaj ? ' title="' + E(st.mesaj) + '"' : '';
    return '<span class="betik-rozet ' + cls + '" id="betik-durum-pill" data-tur="betik-durum"' + ipucu + '>' + E(metin) + '</span>';
  }
  function ciktiHtml(ch) {
    if (!ch) return '<div class="cap">Henüz çalıştırılmadı. Çalıştır düğmesi betiği buradaki değişkenlerle dener; bildirimler Konsol’a da yazar.</div>';
    var satirlar = [];
    if (!ch.ok && ch.error) satirlar.push('<div class="betik-cikti-hata">Satır ' + E(ch.error.line) + ': ' + E(ch.error.msg) + '</div>');
    (ch.outputs || []).forEach(function (o) { satirlar.push('<div>' + E(o) + '</div>'); });
    var deg = Object.keys(ch.changes || {});
    if (deg.length) {
      satirlar.push('<div class="cap">Değişen değişkenler: ' + E(deg.map(function (k) {
        var s = hasS(); var v = s && Array.isArray(s.vars) ? s.vars.find(function (x) { return x.id === k; }) : null;
        return (v ? v.name : k) + ' = ' + JSON.stringify(ch.changes[k]);
      }).join(', ')) + '</div>');
    }
    if (ch.pendingGoto) satirlar.push('<div class="cap">Sahneye git işareti: ' + E(ch.pendingGoto) + ' (Oyna’da uygulanır)</div>');
    if (!satirlar.length) satirlar.push('<div class="cap">Çıktı yok.</div>');
    return satirlar.join('');
  }
  function blokAlanHtml(b, sc) {
    var s = hasS();
    var varSec = function (alan, sec) {
      var liste = s && Array.isArray(s.vars) ? s.vars : [];
      return '<select class="field betik-blok-field" data-bid="' + E(b.id) + '" data-scid="' + E(sc.id) + '" data-alan="' + alan + '" onchange="RowlBetik.alan(this)" aria-label="Değişken">' + liste.map(function (v) { return '<option value="' + E(v.id) + '"' + (String(sec || '') === String(v.id) ? ' selected' : '') + '>' + E(v.name) + '</option>'; }).join('') + '</select>';
    };
    var metinAlan = function (alan, ad, deger, sayisal) {
      return '<label class="betik-blok-alan"><span class="cap">' + E(ad) + '</span><input class="field betik-blok-field" data-bid="' + E(b.id) + '" data-scid="' + E(sc.id) + '" data-alan="' + alan + '"' + (sayisal ? ' data-sayisal="1" type="number"' : '') + ' value="' + E(deger === undefined || deger === null ? '' : deger) + '" onchange="RowlBetik.alan(this)" aria-label="' + E(ad) + '"></label>';
    };
    if (b.t === 'eger') {
      var oplar = [['=', 'eşit'], ['!=', 'eşit değil'], ['>', 'büyük'], ['>=', 'büyük ya da eşit'], ['<', 'küçük'], ['<=', 'küçük ya da eşit']];
      return '<div class="betik-blok-kosul">' + varSec('kosulVar', b.kosulVar)
        + '<select class="field betik-blok-field betik-blok-op" data-bid="' + E(b.id) + '" data-scid="' + E(sc.id) + '" data-alan="kosulOp" onchange="RowlBetik.alan(this)" aria-label="Karşılaştırma">' + oplar.map(function (o) { return '<option value="' + E(o[0]) + '"' + (String(b.kosulOp) === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select>'
        + metinAlan('kosulDeger', 'Değer', b.kosulDeger, false) + '</div>';
    }
    if (b.t === 'ayarla') return '<div class="betik-blok-satir">' + varSec('var', b.var) + metinAlan('deger', 'Değer', b.deger, false) + '</div>';
    if (b.t === 'artir') return '<div class="betik-blok-satir">' + varSec('var', b.var) + metinAlan('miktar', 'Miktar', b.miktar, true) + '</div>';
    if (b.t === 'git') {
      var sahneler = s && s.scenes ? Object.keys(s.scenes).map(function (k) { return [k, s.scenes[k].title]; }) : [];
      return '<select class="field betik-blok-field" data-bid="' + E(b.id) + '" data-scid="' + E(sc.id) + '" data-alan="sahne" onchange="RowlBetik.alan(this)" aria-label="Sahne">' + sahneler.map(function (o) { return '<option value="' + E(o[0]) + '"' + (String(b.sahne) === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select>';
    }
    if (b.t === 'bildir') return metinAlan('metin', 'Bildirim metni', b.metin, false);
    if (b.t === 'bekle') return metinAlan('sure', 'Süre (sn)', b.sure, true);
    if (b.t === 'tekrarla') return metinAlan('adet', 'Kaç kez', b.adet, true);
    return '';
  }
  function blokListeHtml(liste, yol, sc, girinti) {
    girinti = girinti || 0;
    var parca = [];
    parca.push('<div class="betik-blok-liste' + (UI.hedefYol === yol && UI.hedefScid === sc.id ? ' hedef' : '') + '" data-betik-yol="' + E(yol) + '">');
    if (!(liste || []).length) parca.push('<div class="cap betik-blok-bos">Bu listede blok yok. Paletten blok ekle ya da buraya sürükle.</div>');
    (liste || []).forEach(function (b, ix) {
      parca.push('<div class="betik-blok" data-betik-blok="' + E(b.id) + '" data-betik-yol="' + E(yol) + '" style="margin-left:' + (girinti * 10) + 'px">');
      parca.push('<div class="betik-blok-hd">'
        + '<span class="betik-blok-tut" draggable="true" data-betik-surukle-blok="' + E(b.id) + '" data-scid="' + E(sc.id) + '" data-tip="Taşı" aria-label="Bloğu taşı">' + I('more', 13, 'var(--t3)') + '</span>'
        + '<span class="betik-blok-ad">' + E(blokAdi(b.t)) + '</span>'
        + '<span class="betik-blok-islemler">'
        + '<button type="button" class="ib betik-blok-btn" data-a="betikBlokYukari" data-id="' + E(b.id) + '" data-yol="' + E(yol) + '" data-scid="' + E(sc.id) + '" aria-label="Yukarı taşı" ' + (ix === 0 ? 'disabled' : '') + '><span style="display:inline-flex;transform:rotate(180deg)" aria-hidden="true">' + I('chev', 13) + '</span></button>'
        + '<button type="button" class="ib betik-blok-btn" data-a="betikBlokAsagi" data-id="' + E(b.id) + '" data-yol="' + E(yol) + '" data-scid="' + E(sc.id) + '" aria-label="Aşağı taşı" ' + (ix === (liste || []).length - 1 ? 'disabled' : '') + '>' + I('down', 13) + '</button>'
        + '<button type="button" class="ib betik-blok-btn" data-a="betikBlokSil" data-id="' + E(b.id) + '" data-yol="' + E(yol) + '" data-scid="' + E(sc.id) + '" aria-label="Bloğu sil">' + I('trash', 13) + '</button>'
        + '</span></div>');
      parca.push(blokAlanHtml(b, sc));
      if (b.t === 'eger') {
        parca.push('<div class="betik-blok-icerik"><span class="cap">Doğruysa</span>' + blokListeHtml(b.ic || [], b.id + ':ic', sc, girinti + 1) + '<button type="button" class="b ghost betik-blok-hedef' + (UI.hedefScid === sc.id && UI.hedefYol === b.id + ':ic' ? ' on" aria-pressed="true' : '') + '" data-a="betikBlokHedef" data-yol="' + E(b.id + ':ic') + '" data-scid="' + E(sc.id) + '">Buraya ekle</button></div>');
        parca.push('<div class="betik-blok-icerik"><span class="cap">Değilse</span>' + blokListeHtml(b.dis || [], b.id + ':dis', sc, girinti + 1) + '<button type="button" class="b ghost betik-blok-hedef' + (UI.hedefScid === sc.id && UI.hedefYol === b.id + ':dis' ? ' on" aria-pressed="true' : '') + '" data-a="betikBlokHedef" data-yol="' + E(b.id + ':dis') + '" data-scid="' + E(sc.id) + '">Buraya ekle</button></div>');
      }
      if (b.t === 'tekrarla') {
        parca.push('<div class="betik-blok-icerik"><span class="cap">İçeri</span>' + blokListeHtml(b.govde || [], b.id + ':govde', sc, girinti + 1) + '<button type="button" class="b ghost betik-blok-hedef' + (UI.hedefScid === sc.id && UI.hedefYol === b.id + ':govde' ? ' on" aria-pressed="true' : '') + '" data-a="betikBlokHedef" data-yol="' + E(b.id + ':govde') + '" data-scid="' + E(sc.id) + '">Buraya ekle</button></div>');
      }
      parca.push('</div>');
    });
    parca.push('</div>');
    return parca.join('');
  }
  function blokPanelHtml(cur) {
    var lua = blokToLua(cur.bloks || []);
    var palet = BLOK_TIPLERI.map(function (t) {
      return '<button type="button" class="b sec betik-palet-btn" draggable="true" data-betik-surukle-tip="' + E(t.t) + '" data-a="betikBlokEkle" data-t="' + E(t.t) + '" data-scid="' + E(cur.id) + '">' + E(t.ad) + '</button>';
    }).join('');
    return '<div class="betik-blok-panel">'
      + '<div class="betik-palet" data-tur="blok-palet" aria-label="Blok paleti"><span class="cap">Palet</span>' + palet + '</div>'
      + '<div class="cap betik-blok-not">Bloklar veri olarak saklanır. Palete tıkla ya da sürükle; “Buraya ekle” ile iç listeyi hedefle. Bekle, oyunda akışı süre boyunca durdurur.</div>'
      + '<div class="betik-blok-tuv" data-tur="blok-tuv">' + blokListeHtml(cur.bloks || [], '', cur, 0) + '</div>'
      + '<details class="betik-blok-one" open><summary>Lua’ya çevir</summary><pre class="betik-lua-one num" data-tur="blok-lua-onizleme">' + E(lua) + '</pre></details>'
      + '</div>';
  }
  function semaPanelHtml() {
    var liste = semaListesi();
    if (!liste.some(function (x) { return x.type === UI.sema; })) UI.sema = liste[0] ? liste[0].type : 'rowl.script';
    var secili = liste.find(function (x) { return x.type === UI.sema; }) || liste[0];
    var sol = liste.map(function (x) {
      return '<button type="button" class="p2-pill betik-sema-btn' + (x.type === UI.sema ? ' on' : '') + '" data-a="betikSemaSec" data-tip="' + E(x.type) + '">' + E(x.ad) + '</button>';
    }).join('');
    return '<div class="betik-semalar" data-tur="betik-semalar">'
      + '<div class="betik-sema-ust" data-tur="sema-listesi">' + sol + '</div>'
      + '<pre class="betik-sema-json num" data-tur="sema-json">' + E(secili ? JSON.stringify(secili.object, null, 2) : '') + '</pre>'
      + '<div class="cap">Şema, bileşenin alanlarını ve varsayılanlarını anlatır. Motor şemaları rowl.component-schema/1 biçiminde tutar.</div>'
      + '</div>';
  }
  function modAgaci(mod) {
    if (!mod) return '';
    return 'mods/\n  ' + mod.id + '/\n    mod.rowl.json\n    sahneler/\n      son.scene.json';
  }
  function eklentilerPanelHtml() {
    var mods = modsEnsure();
    if (!mods.some(function (m) { return m.id === UI.modSecili; })) UI.modSecili = mods[0] ? mods[0].id : '';
    var secili = mods.find(function (m) { return m.id === UI.modSecili; }) || null;
    var satirlar = mods.map(function (m) {
      return '<div class="betik-mod-satir' + (m.id === UI.modSecili ? ' on' : '') + '">'
        + '<div class="betik-mod-ana"><span class="betik-mod-ad">' + E(m.ad) + '</span><span class="cap num">' + E(m.id) + ' · ' + E(m.surum) + ' · ' + E(m.tur) + '</span><span class="cap">' + E(m.aciklama) + '</span></div>'
        + '<span class="betik-rozet ' + (m.etkin ? 'calisti' : 'yok') + '">' + (m.etkin ? 'Etkin' : 'Kapalı') + '</span>'
        + '<button type="button" class="b sec" data-a="betikModEtkin" data-id="' + E(m.id) + '">' + (m.etkin ? 'Kapat' : 'Etkinleştir') + '</button>'
        + '</div>';
    }).join('');
    var alt = '';
    if (secili) {
      var s = hasS();
      var sahneVar = !!(s && s.scenes && s.scenes['mx-son']);
      alt = '<div class="betik-mod-detay"><div class="cap">mods/ klasörü</div>'
        + '<pre class="betik-mod-agac num" data-tur="mod-agaci">' + E(modAgaci(secili)) + '</pre>'
        + '<div class="cap">' + E(secili.aciklama) + '</div>'
        + (secili.id === 'ornek.yeni-sonlar'
          ? '<button type="button" class="b pri" data-a="betikModSahneEkle" data-id="' + E(secili.id) + '" ' + ((!secili.etkin || sahneVar) ? 'disabled' : '') + '>' + (sahneVar ? 'Sahne eklendi' : secili.etkin ? 'Örnek sahneyi projeye ekle' : 'Önce etkinleştir') + '</button>'
          : '<div class="cap">Bu örnek paketin eklenecek sahnesi yok.</div>')
        + '</div>';
    }
    return '<div class="betik-eklentiler" data-tur="betik-eklentiler">'
      + '<div class="betik-mod-listesi" data-tur="mod-listesi">' + satirlar + '</div>'
      + alt
      + '<div class="cap">Prototipte benzetim: mod dosyası indirilmez ya da kurulmaz; örnek sahne isteğe göre projeye eklenir.</div>'
      + '</div>';
  }
  function panelHtml(cur) {
    if (!cur) return '';
    scriptSekil(cur);
    var kod = scriptKodu(cur);
    var st = durumOku(cur.id, kod);
    var sekme = UI.sekme;
    var sekmeler = '<div class="p2-pills betik-sekmeler" data-tur="betik-sekmeler" role="tablist">'
      + [['betik', 'Betik'], ['semalar', 'Şemalar'], ['eklentiler', 'Eklentiler']].map(function (t) {
        return '<button type="button" class="p2-pill' + (sekme === t[0] ? ' on' : '') + '" role="tab" aria-selected="' + (sekme === t[0]) + '" data-a="betikSekme" data-s="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
    var ust = '<div class="p2-bar betik-ust">'
      + '<button class="b sec" style="height:26px;padding:0 9px;font-size:12px" data-a="p2ScriptMenu" aria-haspopup="menu">' + I('code', 13, 'var(--t3)') + '<span>' + E(cur.name) + '</span>' + I('down', 11, 'var(--t3)') + '</button>'
      + '<button class="ib" style="width:26px;height:26px" data-a="p2ScriptNew" data-tip="Yeni betik" aria-label="Yeni betik">' + I('plus', 13) + '</button>'
      + '<span style="flex:1"></span>'
      + durumPillHtml(cur, kod)
      + '<button type="button" class="b pri betik-calistir" data-a="betikCalistir" data-scid="' + E(cur.id) + '" data-tur="betik-calistir">Çalıştır</button>'
      + '</div>'
      + '<div class="p2-bar betik-ust2">' + sekmeler
      + (sekme === 'betik'
        ? '<span class="seg betik-modseg" data-tur="betik-mod" aria-label="Betik biçimi"><button type="button" class="' + (cur.mode !== 'blok' ? 'on' : '') + '" data-a="betikMod" data-m="lua" data-scid="' + E(cur.id) + '">Lua</button><button type="button" class="' + (cur.mode === 'blok' ? 'on' : '') + '" data-a="betikMod" data-m="blok" data-scid="' + E(cur.id) + '">Blok</button></span>'
        : '')
      + (st.mesaj ? '<span class="cap betik-durum-mesaj" role="status">' + E(st.mesaj) + '</span>' : '')
      + '</div>';
    if (sekme === 'semalar') return '<div class="p2-wrap">' + ust + '<div class="p2-scroll">' + semaPanelHtml() + '</div></div>';
    if (sekme === 'eklentiler') return '<div class="p2-wrap">' + ust + '<div class="p2-scroll">' + eklentilerPanelHtml() + '</div></div>';
    if (cur.mode === 'blok') {
      return '<div class="p2-wrap">' + ust + '<div class="p2-scroll betik-kaydir">' + blokPanelHtml(cur) + '</div>'
        + '<div class="betik-cikti" id="betik-cikti" data-tur="betik-cikti">' + ciktiHtml(UI.sonCikti) + '</div></div>';
    }
    var lineCnt = Math.max(1, (cur.code || '').split('\n').length);
    var hataSatir = st.durum === 'hata' ? st.satir : null;
    var nums = Array.from({ length: lineCnt }, function (_, ix) { return (ix + 1) === hataSatir ? '<span class="betik-gut-hata">' + (ix + 1) + '</span>' : String(ix + 1); }).join('\n');
    var hl = highlightLuaLocal(cur.code || '');
    return '<div class="p2-wrap">' + ust
      + '<div class="p2-code-wrap betik-kod-wrap">'
      + '<pre class="p2-gutter num" id="p2-lua-gut" aria-hidden="true">' + nums + '</pre>'
      + '<div class="p2-code-area">'
      + (hataSatir ? '<div class="betik-hata-cizgisi" data-betik-satir="' + hataSatir + '" style="top:' + ((hataSatir - 1) * 20 + 10) + 'px" aria-hidden="true"></div>' : '')
      + '<pre class="p2-code-hl" id="p2-lua-hl" aria-hidden="true">' + hl + '</pre>'
      + '<textarea class="p2-code-ta" id="p2-lua-ta" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Lua betik düzenleyici" oninput="P2.onScriptInput(this)" onscroll="P2.syncScriptScroll(this)">' + E(cur.code || '') + '</textarea>'
      + '</div></div>'
      + '<div class="betik-cikti" id="betik-cikti" data-tur="betik-cikti">' + ciktiHtml(UI.sonCikti) + '</div>'
      + '</div>';
  }
  var LUA_KW2 = { 'and': 1, 'break': 1, 'do': 1, 'else': 1, 'elseif': 1, 'end': 1, 'false': 1, 'for': 1, 'function': 1, 'goto': 1, 'if': 1, 'in': 1, 'local': 1, 'nil': 1, 'not': 1, 'or': 1, 'repeat': 1, 'return': 1, 'then': 1, 'true': 1, 'until': 1, 'while': 1 };
  function highlightLuaLocal(code) {
    var re = /(--[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/g;
    var out = '', last = 0, m;
    while ((m = re.exec(code)) !== null) {
      if (m.index > last) out += E(code.slice(last, m.index));
      if (m[1]) out += '<span class="p2-lua-cm">' + E(m[1]) + '</span>';
      else if (m[2]) out += '<span class="p2-lua-str">' + E(m[2]) + '</span>';
      else if (m[3]) out += '<span class="p2-lua-num">' + E(m[3]) + '</span>';
      else if (m[4]) out += LUA_KW2[m[4]] ? '<span class="p2-lua-kw">' + E(m[4]) + '</span>' : E(m[4]);
      last = re.lastIndex;
    }
    if (last < code.length) out += E(code.slice(last));
    return out + (code.endsWith('\n') ? ' ' : '');
  }

  /* ============ Panel etkileşimi ============ */
  function panelYenile() { try { if (W.DOCK && W.DOCK.refresh) W.DOCK.refresh(['betik']); else if (typeof render === 'function') render(); } catch (e) { } }
  function mutYap(etiket, fn) { try { if (typeof mut === 'function') { mut(etiket, fn); return; } } catch (e) { } fn(); panelYenile(); }
  function toastYap(m) { try { if (typeof toast === 'function') toast(m); } catch (e) { } }
  function eylemKayit() {
    try { if (typeof A === 'undefined') return; } catch (e) { return; }
    A.betikCalistir = function (el) {
      var sc = scriptBul(el.dataset.scid);
      if (!sc) return;
      var oy = null;
      try { if (typeof OY !== 'undefined' && OY && OY.st) oy = OY; } catch (e) { }
      var r = betikCalistir(sc, { OY: oy, olay: '', fnName: '', args: [], sceneId: null, donenIslevVarsTablo: true });
      UI.sonCikti = { ok: r.ok, error: r.error, outputs: r.outputs, changes: r.changes, pendingGoto: r.pendingGoto };
      var box = document.getElementById('betik-cikti');
      if (box) box.innerHTML = ciktiHtml(UI.sonCikti);
      try { betikRozetleri(); } catch (e) { }
      // Durum hapını anında güncelle (tam yenileme imleci kaybettirir)
      var pill = document.getElementById('betik-durum-pill');
      if (pill) {
        var st2 = DURUM[sc.id] || { durum: 'calisti' };
        pill.className = 'betik-rozet ' + (st2.durum === 'hata' ? 'hata' : st2.durum === 'calisti' ? 'calisti' : 'hazir');
        pill.textContent = st2.durum === 'hata' ? ('Hata' + (st2.satir ? ' · satır ' + st2.satir : '')) : st2.durum === 'calisti' ? 'Çalıştı' : 'Hazır';
      }
      if (r.ok) toastYap('Betik çalıştı: ' + sc.name);
    };
    A.betikMod = function (el) {
      var sc = scriptBul(el.dataset.scid);
      if (!sc) return;
      var m = el.dataset.m === 'blok' ? 'blok' : 'lua';
      if (sc.mode === m) return;
      mutYap('Betik biçimi', function () { scriptSekil(sc); sc.mode = m; if (m === 'blok') sc.bloks = Array.isArray(sc.bloks) ? sc.bloks : []; else if (!sc.code) sc.code = blokToLua(sc.bloks || []); });
    };
    A.betikSekme = function (el) { UI.sekme = el.dataset.s || 'betik'; panelYenile(); };
    A.betikSemaSec = function (el) { UI.sema = el.dataset.tip || el.getAttribute('data-tip') || UI.sema; panelYenile(); };
    A.betikBlokEkle = function (el) {
      var sc = scriptBul(el.dataset.scid); if (!sc) return;
      scriptSekil(sc);
      var yol = (UI.hedefScid === sc.id ? UI.hedefYol : '') || '';
      var liste = yolListesi(sc, yol);
      if (!liste) liste = yolListesi(sc, '');
      var nb = yeniBlok(el.dataset.t);
      mutYap('Blok ekle', function () { liste.push(nb); });
    };
    A.betikBlokHedef = function (el) { UI.hedefYol = el.dataset.yol || ''; UI.hedefScid = el.dataset.scid || ''; panelYenile(); };
    A.betikBlokSil = function (el) {
      var sc = scriptBul(el.dataset.scid); if (!sc) return;
      var bul = blokBul(sc.bloks || [], el.dataset.id);
      if (!bul) return;
      mutYap('Blok sil', function () { bul.liste.splice(bul.index, 1); });
    };
    function blokTasima(el, yon) {
      var sc = scriptBul(el.dataset.scid); if (!sc) return;
      var liste = yolListesi(sc, el.dataset.yol || '');
      if (!liste) return;
      var ix = liste.findIndex(function (b) { return b.id === el.dataset.id; });
      if (ix < 0) return;
      var yeni = ix + yon;
      if (yeni < 0 || yeni >= liste.length) return;
      mutYap('Blok taşı', function () { var x = liste.splice(ix, 1)[0]; liste.splice(yeni, 0, x); });
    }
    A.betikBlokYukari = function (el) { blokTasima(el, -1); };
    A.betikBlokAsagi = function (el) { blokTasima(el, 1); };
    A.betikModEtkin = function (el) {
      var mods = modsEnsure();
      var mod = mods.find(function (m) { return m.id === el.dataset.id; });
      if (!mod) return;
      UI.modSecili = mod.id;
      mutYap('Mod ' + (mod.etkin ? 'kapat' : 'etkinleştir'), function () { mod.etkin = !mod.etkin; });
    };
    A.betikModSahneEkle = function (el) {
      var mods = modsEnsure();
      var mod = mods.find(function (m) { return m.id === el.dataset.id; });
      var s = hasS();
      if (!mod || !s) return;
      if (!mod.etkin) { toastYap('Önce modu etkinleştir'); return; }
      if (s.scenes && s.scenes['mx-son']) { toastYap('Örnek sahne zaten projede'); return; }
      mutYap('Mod sahnesi ekle', function () {
        var bid = 'mxb1';
        try { if (typeof nid === 'function') bid = nid('b'); } catch (e) { }
        if (!s.scenes) s.scenes = {};
        s.scenes['mx-son'] = { title: 'Mod sonu (örnek)', bg: 'hills', x: 1850, y: 180, blocks: [{ id: bid, t: 'narr', text: 'Sis kalkıyor. Bu sahne örnek içerik modundan geldi.' }] };
        if (!Array.isArray(s.chapters)) s.chapters = [];
        var ornekBolum = s.chapters.find(function (c) { return c.id === 'c-ornekler' || c.name === 'Örnekler'; });
        if (!ornekBolum) { ornekBolum = { id: 'c-ornekler', name: 'Örnekler', scenes: [] }; s.chapters.push(ornekBolum); }
        if (!Array.isArray(ornekBolum.scenes)) ornekBolum.scenes = [];
        s.chapters.forEach(function (c) { if (c !== ornekBolum && Array.isArray(c.scenes)) c.scenes = c.scenes.filter(function (sid) { return sid !== 'mx-son'; }); });
        if (ornekBolum.scenes.indexOf('mx-son') < 0) ornekBolum.scenes.push('mx-son');
      });
      toastYap('Örnek sahne eklendi: Mod sonu (örnek)');
    };
  }
  function hataCizgisiGuncelle(ta, satir) {
    try {
      if (!ta || !ta.parentElement) return;
      var alan = ta.parentElement;
      var cizgi = alan.querySelector('.betik-hata-cizgisi');
      if (!satir) { if (cizgi) cizgi.remove(); return; }
      if (!cizgi) { cizgi = document.createElement('div'); cizgi.className = 'betik-hata-cizgisi'; cizgi.setAttribute('aria-hidden', 'true'); alan.insertBefore(cizgi, alan.firstChild); }
      cizgi.dataset.betikSatir = String(satir);
      cizgi.style.top = ((satir - 1) * 20 + 10 - (ta.scrollTop || 0)) + 'px';
    } catch (e) { }
  }
  function kodDegisti(ta, cur) {
    if (!ta || !cur) return;
    var sc = cur;
    clearTimeout(kodDegisti._t);
    kodDegisti._t = setTimeout(function () {
      scriptSekil(sc);
      var ln = lintKod(sc.mode === 'blok' ? blokToLua(sc.bloks || []) : (sc.code || ''));
      if (ln.error) durumYaz(sc.id, 'hata', ln.error.msg, ln.error.line);
      else if (ln.bilinmeyen.length) { DURUM[sc.id] = { durum: 'hazir', mesaj: 'Bilinmeyen işlev: rowl.' + ln.bilinmeyen[0].ad, satir: null, zaman: Date.now() }; }
      else DURUM[sc.id] = { durum: 'hazir', mesaj: '', satir: null, zaman: Date.now() };
      var gut = document.getElementById('p2-lua-gut');
      if (gut) {
        var sayi = Math.max(1, (sc.code || '').split('\n').length);
        var hs = ln.error ? ln.error.line : null;
        gut.innerHTML = Array.from({ length: sayi }, function (_, ix) { return (ix + 1) === hs ? '<span class="betik-gut-hata">' + (ix + 1) + '</span>' : String(ix + 1); }).join('\n');
      }
      var pill = document.getElementById('betik-durum-pill');
      if (pill) {
        var st2 = DURUM[sc.id];
        pill.className = 'betik-rozet ' + (st2.durum === 'hata' ? 'hata' : st2.durum === 'calisti' ? 'calisti' : 'hazir');
        pill.textContent = st2.durum === 'hata' ? ('Hata' + (st2.satir ? ' · satır ' + st2.satir : '')) : 'Hazır';
        if (st2.mesaj) pill.title = st2.mesaj;
      }
      hataCizgisiGuncelle(ta, ln.error ? ln.error.line : null);
      try { betikRozetleri(); } catch (e) { }
      oneriGuncelle(ta, sc);
    }, 320);
  }
  /* rowl. önerisi */
  var oneriAktif = -1;
  function oneriKapat() { var el = document.getElementById('betik-oneri'); if (el) el.remove(); oneriAktif = -1; }
  function oneriGuncelle(ta, sc) {
    if (!ta || document.activeElement !== ta) { oneriKapat(); return; }
    var pos = ta.selectionStart || 0;
    var oncesi = ta.value.slice(0, pos);
    var m = oncesi.match(/(?:^|[\s(;])rowl\.([A-Za-z_]*)$/) || oncesi.match(/rowl\.([A-Za-z_]*)$/);
    if (!m) { oneriKapat(); return; }
    var parca = m[1] || '';
    var adaylar = ROWL_API.filter(function (a) { return a.indexOf(parca) === 0; });
    if (!adaylar.length) { oneriKapat(); return; }
    oneriAktif = Math.max(0, Math.min(oneriAktif < 0 ? 0 : oneriAktif, adaylar.length - 1));
    var eski = document.getElementById('betik-oneri');
    if (eski) eski.remove();
    var div = document.createElement('div');
    div.className = 'fl betik-oneri';
    div.id = 'betik-oneri';
    div.setAttribute('role', 'listbox');
    div.setAttribute('aria-label', 'rowl işlev önerileri');
    div.innerHTML = adaylar.map(function (a, ix) { return '<button type="button" class="betik-oneri-btn' + (ix === oneriAktif ? ' on' : '') + '" role="option" aria-selected="' + (ix === oneriAktif) + '" data-betik-oneri="' + E(a) + '">rowl.' + E(a) + '</button>'; }).join('');
    document.body.appendChild(div);
    var r = ta.getBoundingClientRect();
    var w = Math.min(280, Math.max(180, div.offsetWidth || 220));
    div.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + 12)) + 'px';
    div.style.top = Math.min(innerHeight - div.offsetHeight - 8, r.bottom + 6) + 'px';
    div.style.width = w + 'px';
  }
  function oneriEkle(ta, ad) {
    var pos = ta.selectionStart || 0;
    var oncesi = ta.value.slice(0, pos);
    var m = oncesi.match(/rowl\.([A-Za-z_]*)$/);
    if (!m) return;
    var bas = pos - m[0].length;
    var metin = ta.value.slice(0, bas) + 'rowl.' + ad + '(' + ta.value.slice(pos);
    ta.value = metin;
    var yeni = bas + ('rowl.' + ad + '(').length;
    ta.focus();
    try { ta.setSelectionRange(yeni, yeni); } catch (e) { }
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    oneriKapat();
  }
  function tarayiciBagla() {
    if (typeof document === 'undefined') return;
    kancaKayit();
    eylemKayit();
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-betik-oneri]');
      if (b) { var ta = document.getElementById('p2-lua-ta'); if (ta) oneriEkle(ta, b.dataset.betikOneri); return; }
      if (!e.target.closest('#betik-oneri')) oneriKapat();
    });
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'p2-lua-ta') {
        // P2.onScriptInput zaten kodu güncelledi; cur'u bulmak için textarea değerini eşle.
        var s = hasS();
        var cur = null;
        if (s && Array.isArray(s.scripts)) cur = s.scripts.find(function (x) { return (x.code || '') === e.target.value; }) || null;
        if (!cur && s && Array.isArray(s.scripts) && s.scripts.length) {
          // Eşleşme yoksa (kod değişti), ilk Lua betiğini varsay
          cur = s.scripts[0];
          for (var i = 0; i < s.scripts.length; i++) { if (s.scripts[i].mode !== 'blok') { cur = s.scripts[i]; break; } }
        }
        if (cur) { cur.code = e.target.value; oneriGuncelle(e.target, cur); }
      }
    });
    document.addEventListener('keydown', function (e) {
      var ta = e.target;
      if (!ta || ta.id !== 'p2-lua-ta') return;
      var pop = document.getElementById('betik-oneri');
      if (!pop) return;
      var btns = pop.querySelectorAll('[data-betik-oneri]');
      if (!btns.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        oneriAktif = (oneriAktif + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
        btns.forEach(function (x, ix) { x.classList.toggle('on', ix === oneriAktif); x.setAttribute('aria-selected', String(ix === oneriAktif)); });
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        var sec = btns[Math.max(0, oneriAktif)] || btns[0];
        if (sec) { e.preventDefault(); oneriEkle(ta, sec.dataset.betikOneri); }
      } else if (e.key === 'Escape') { oneriKapat(); }
    }, true);
    document.addEventListener('scroll', function (e) {
      if (e.target && e.target.id === 'p2-lua-ta') {
        var cizgi = e.target.parentElement && e.target.parentElement.querySelector('.betik-hata-cizgisi');
        if (cizgi && cizgi.dataset.betikSatir) cizgi.style.top = ((Number(cizgi.dataset.betikSatir) - 1) * 20 + 10 - (e.target.scrollTop || 0)) + 'px';
      }
    }, true);
    document.addEventListener('change', function (e) {
      var sel = e.target && e.target.closest ? e.target.closest('[data-betik-modsec]') : null;
      if (!sel) return;
      var sc = scriptBul(sel.dataset.betikModsec);
      if (!sc) return;
      mutYap('Betik biçimi', function () { scriptSekil(sc); sc.mode = sel.value === 'blok' ? 'blok' : 'lua'; });
    });
    document.addEventListener('rowl:render', function () { setTimeout(function () { try { betikRozetleri(); } catch (e) { } }, 0); });
    // Tıklama olayı: oyun alanında düğme dışı tıklamada tiklama betiklerini çalıştır.
    document.addEventListener('click', function (e) {
      try {
        if (typeof OY === 'undefined' || !OY || !OY.st) return;
        if (e.target.closest('button,input,textarea,select,a')) return;
        var g = e.target.closest('#game,.game,#stage-game');
        if (!g) return;
        if (OY.screen && OY.screen !== 'play' && !OY.inline) return;
        senaryoCalistir(OY.st.sid, 'tiklama', OY, {});
      } catch (err) { }
    }, true);
    /* Blok sürükle-bırak */
    document.addEventListener('dragstart', function (e) {
      var pal = e.target.closest('[data-betik-surukle-tip]');
      var tut = e.target.closest('[data-betik-surukle-blok]');
      if (pal) { tarayiciBagla._drag = { tip: 'palet', t: pal.dataset.betikSurukleTip }; try { e.dataTransfer.setData('text/rowl-blok', pal.dataset.betikSurukleTip); e.dataTransfer.effectAllowed = 'copy'; } catch (err) { } return; }
      if (tut) { tarayiciBagla._drag = { tip: 'blok', id: tut.dataset.betikSurukleBlok, scid: tut.dataset.scid }; try { e.dataTransfer.setData('text/rowl-blok-id', tut.dataset.betikSurukleBlok); e.dataTransfer.effectAllowed = 'move'; } catch (err) { } }
    });
    document.addEventListener('dragover', function (e) {
      var hedef = e.target.closest('.betik-blok-liste,.betik-blok');
      if (!hedef || !tarayiciBagla._drag) return;
      e.preventDefault();
      document.querySelectorAll('.betik-birak').forEach(function (x) { if (x !== hedef) x.classList.remove('betik-birak'); });
      hedef.classList.add('betik-birak');
    });
    document.addEventListener('dragleave', function (e) {
      var hedef = e.target.closest('.betik-blok-liste,.betik-blok');
      if (hedef) hedef.classList.remove('betik-birak');
    });
    document.addEventListener('drop', function (e) {
      var drag = tarayiciBagla._drag;
      var hedef = e.target.closest('.betik-blok-liste,.betik-blok');
      document.querySelectorAll('.betik-birak').forEach(function (x) { x.classList.remove('betik-birak'); });
      if (!hedef || !drag) return;
      e.preventDefault();
      var sc = null;
      var grip = document.querySelector('[data-betik-surukle-blok]');
      // Hedef listedeki ilk bloğun scid'sinden betiği bul; yoksa paneldeki ilk blok betiği.
      var ornek = hedef.closest('[data-tur="blok-tuv"]') ? hedef.querySelector('[data-scid]') : null;
      var scid = ornek ? ornek.dataset.scid : (drag.scid || '');
      sc = scriptBul(scid);
      if (!sc) { var s = hasS(); if (s && Array.isArray(s.scripts)) sc = s.scripts.find(function (x) { return x.mode === 'blok'; }) || s.scripts[0]; }
      if (!sc) return;
      scriptSekil(sc);
      var yol = '', index = null;
      var satir = e.target.closest('.betik-blok');
      if (satir) {
        yol = satir.dataset.betikYol || '';
        var liste0 = yolListesi(sc, yol);
        if (liste0) index = liste0.findIndex(function (b) { return b.id === satir.dataset.betikBlok; });
      } else {
        var konteyner = e.target.closest('.betik-blok-liste');
        yol = konteyner ? (konteyner.dataset.betikYol || '') : '';
      }
      var hedefListe = yolListesi(sc, yol);
      if (!hedefListe) hedefListe = yolListesi(sc, '');
      if (drag.tip === 'palet') {
        var nb = yeniBlok(drag.t);
        mutYap('Blok ekle (sürükle)', function () { if (index === null || index < 0) hedefListe.push(nb); else hedefListe.splice(index, 0, nb); });
      } else if (drag.tip === 'blok') {
        var bul = blokBul(sc.bloks || [], drag.id);
        if (!bul) return;
        mutYap('Blok taşı (sürükle)', function () {
          var tas = bul.liste.splice(bul.index, 1)[0];
          var ix = index;
          if (bul.liste === hedefListe && ix !== null && ix > bul.index) ix--;
          if (ix === null || ix < 0) hedefListe.push(tas); else hedefListe.splice(ix, 0, tas);
        });
      }
      tarayiciBagla._drag = null;
    });
  }
  function betikRozetleri() {
    if (typeof document === 'undefined') return;
    try {
      document.querySelectorAll('section.comp').forEach(function (sec) {
        var baslikEl = sec.querySelector('.comp-title');
        var baslik = baslikEl ? baslikEl.textContent || '' : '';
        if (baslik.indexOf('Betik') < 0) return;
        var cb = sec.querySelector('.cb');
        var sel = cb ? cb.querySelector('select') : sec.querySelector('select');
        var scId = sel ? sel.value : '';
        var sc = scId ? scriptBul(scId) : null;
        var st = sc ? durumOku(sc.id, scriptKodu(sc)) : { durum: 'hazir' };
        var rozetMetin = !sc ? 'Dosya seçili değil' : st.durum === 'hata' ? ('Hata' + (st.satir ? ' satır ' + st.satir : '')) : st.durum === 'calisti' ? 'Çalıştı' : 'Hazır';
        var rozetCls = !sc ? 'yok' : st.durum;
        var rozetHtml = '<span class="betik-rozet ' + rozetCls + '">' + E(rozetMetin) + '</span>';
        if (!cb) {
          var serit = sec.querySelector('.betik-rozet-serit');
          if (!serit) { serit = document.createElement('span'); serit.className = 'betik-rozet-serit'; var hd = sec.querySelector('.ch2'); if (hd) hd.appendChild(serit); }
          if (serit) serit.innerHTML = rozetHtml;
          return;
        }
        // Olay listesine Satır ve Seçim seçeneklerini de ekle (seçim burada korunur).
        try {
          var evSec = cb.querySelectorAll('select')[1] || null;
          if (evSec) {
            [['satir', 'Satır'], ['secim', 'Seçim']].forEach(function (p) {
              if (!evSec.querySelector('option[value="' + p[0] + '"]')) { var op = document.createElement('option'); op.value = p[0]; op.textContent = p[1]; evSec.appendChild(op); }
            });
            var menuBtn = sec.querySelector('[data-a="compMenu"]');
            var compObj = null;
            try { if (menuBtn && typeof compListOf === 'function') { var lc = compListOf(menuBtn.dataset.sc); compObj = lc && lc[+menuBtn.dataset.i]; } } catch (e2) { }
            if (compObj && compObj.event) evSec.value = String(compObj.event);
          }
        } catch (e) { }
        cb.querySelectorAll('.cap').forEach(function (cap) {
          if (String(cap.textContent || '').trim() === 'Prototipte betik çalıştırılmaz.') cap.textContent = 'Olay anında çalışır; durum rozeti aşağıda.';
        });
        var ek = cb.querySelector('.betik-comp-ek');
        if (!ek) { ek = document.createElement('div'); ek.className = 'betik-comp-ek'; cb.appendChild(ek); }
        var seciliMod = sc && sc.mode === 'blok' ? 'blok' : 'lua';
        ek.innerHTML = rozetHtml + '<span class="cap">Olay anında çalışır.</span>'
          + '<label class="betik-comp-mod"><span class="cap">Biçim</span><select class="field betik-comp-modsec" data-betik-modsec="' + E(scId) + '"' + (sc ? '' : ' disabled') + ' aria-label="Betik biçimi (Lua ya da Blok)">'
          + '<option value="lua"' + (seciliMod === 'lua' ? ' selected' : '') + '>Lua</option>'
          + '<option value="blok"' + (seciliMod === 'blok' ? ' selected' : '') + '>Blok</option></select></label>';
      });
    } catch (e) { }
  }
  function blokAlan(el) {
    if (!el) return;
    var sc = scriptBul(el.dataset.scid);
    if (!sc) return;
    scriptSekil(sc);
    var bul = blokBul(sc.bloks || [], el.dataset.bid);
    if (!bul) return;
    var alan = el.dataset.alan;
    var deger = el.value;
    if (el.dataset.sayisal) deger = Number(deger) || 0;
    mutYap('Blok alanı', function () { bul.blok[alan] = deger; });
  }

  W.RowlBetik = {
    calistirKod: calistirKod,
    lint: lintKod,
    blokToLua: blokToLua,
    yeniBlok: yeniBlok,
    betikCalistir: betikCalistir,
    durum: DURUM,
    panelHtml: panelHtml,
    kodDegisti: kodDegisti,
    alan: blokAlan,
    api: ROWL_API.slice()
  };
  W.RowlBetikPanelHtml = panelHtml;
  W.RowlBetikKodDegisti = kodDegisti;
  try { tarayiciBagla(); } catch (e) { }

  /* P2 (M2-9): telefonda Lua kutusu odaktayken klavyenin üstünde sembol şeridi (Tab ( ) { } [ ] " = . gibi) */
  function sembolSeridiKur() {
    if (typeof document === 'undefined' || !document.body) return;
    var TUSLAR = [['Tab', '  '], ['(', '('], [')', ')'], ['{', '{'], ['}', '}'], ['[', '['], [']', ']'], ['"', '"'], ["'", "'"], ['=', '='], ['.', '.'], [',', ','], [':', ':'], ['#', '#'], ['==', '=='], ['~=', '~='], ['end', 'end'], ['then', 'then'], ['do', 'do'], ['function', 'function']];
    var serit = null;
    var telefon = function () { return window.matchMedia && matchMedia('(max-width:760px), (max-height:500px) and (orientation:landscape)').matches; };
    function yerles() {
      if (!serit) return;
      var vv = window.visualViewport;
      var kb = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
      serit.style.bottom = kb + 'px';
      document.documentElement.style.setProperty('--bs-h', (serit.offsetHeight || 44) + 'px');
    }
    function ekle(ta, t) {
      ta.focus();
      var tamam = false;
      try { tamam = document.execCommand('insertText', false, t); } catch (e) { }
      if (!tamam) {
        var bas = ta.selectionStart || 0, son = ta.selectionEnd || bas;
        ta.value = ta.value.slice(0, bas) + t + ta.value.slice(son);
        try { ta.setSelectionRange(bas + t.length, bas + t.length); } catch (e) { }
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    function kapat() {
      if (serit) { serit.remove(); serit = null; }
      if (document.documentElement.classList.contains('betik-sembol-acik')) document.documentElement.classList.remove('betik-sembol-acik');
    }
    function esitle() {
      var ae = document.activeElement;
      var uygun = ae && ae.id === 'p2-lua-ta' && telefon() && document.documentElement.classList.contains('klavye-acik');
      if (!uygun) { kapat(); return; }
      if (!serit) {
        serit = document.createElement('div');
        serit.className = 'fl betik-sembol';
        serit.setAttribute('role', 'toolbar');
        serit.setAttribute('aria-label', 'Lua sembolleri');
        serit.innerHTML = TUSLAR.map(function (k, i) { return '<button type="button" class="betik-sembol-btn" data-bs="' + i + '" aria-label="' + (k[0] === 'Tab' ? 'Girinti (Tab)' : k[0]) + '">' + k[0] + '</button>'; }).join('');
        serit.addEventListener('pointerdown', function (e) { if (e.target.closest('[data-bs]')) e.preventDefault(); });
        serit.addEventListener('click', function (e) {
          var b = e.target.closest('[data-bs]');
          var ta = document.getElementById('p2-lua-ta');
          if (b && ta) ekle(ta, TUSLAR[+b.dataset.bs][1]);
        });
        document.body.appendChild(serit);
        if (!document.documentElement.classList.contains('betik-sembol-acik')) document.documentElement.classList.add('betik-sembol-acik');
      }
      yerles();
    }
    document.addEventListener('focusin', function () { setTimeout(esitle, 80); });
    document.addEventListener('focusout', function () { setTimeout(esitle, 120); });
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', function () { setTimeout(esitle, 80); }); window.visualViewport.addEventListener('scroll', yerles); }
    try { new MutationObserver(function () { esitle(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) { }
  }
  try { sembolSeridiKur(); } catch (e) { }
})();
