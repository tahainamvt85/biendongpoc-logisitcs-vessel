/* Trang mở ứng dụng BDPOC Vessel & MGO ngoài tên miền Google (GitHub Pages).
 * Vì sao: trình duyệt mặc định của điện thoại thường đăng nhập một tài khoản Google; tài khoản bị hạn chế (Family Link,
 * chưa xác minh tuổi) bị Google chặn script.google.com và chuyển sang families.google.com. Trang này gọi Web App bằng
 * fetch không kèm cookie Google (credentials:'omit'), nên Google coi là người dùng ẩn danh, đúng quyền "Bất kỳ ai".
 * Cách chạy: tải HTML của trang hệ thống (?raw=1) rồi hiện trong khung iframe (mỗi trang một khung mới, không lẫn biến);
 * trong khung có bản thay thế google.script.run / url / history gọi về Web App (POST bridge, 20_WebApp.gs).
 * Cấu hình: window.LP_EXEC (URL /exec của Web App) đặt trong index.html của từng bản (thử / chính). */
(function () {
  'use strict';
  var EXEC = window.LP_EXEC, BASE = location.origin + location.pathname;
  var APP_RE = /^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[^/?#]+\/(?:exec|dev)/;
  var frame = null, onPop = null;

  function params(search) {
    var o = {}, all = {};
    new URLSearchParams(search || location.search).forEach(function (v, k) { if (!(k in o)) o[k] = v; (all[k] = all[k] || []).push(v); });
    return { parameter: o, parameters: all, hash: location.hash.replace(/^#/, '') };
  }
  function qs(obj) {
    var u = new URLSearchParams();
    Object.keys(obj || {}).forEach(function (k) { var v = obj[k]; if (v != null && v !== '') u.set(k, String(v)); });
    var s = u.toString(); return s ? '?' + s : '';
  }
  function status(t, err) {
    var b = document.getElementById('boot'); if (!b) return;
    b.hidden = false; b.className = err ? 'err' : '';
    b.querySelector('p').textContent = t;
    b.querySelector('.retry').hidden = !err;
  }
  async function getJson(res) {
    var t = await res.text();
    try { return JSON.parse(t); } catch (e) { throw Error('Máy chủ chưa trả đúng dữ liệu (có thể đang cập nhật). Thử lại sau ít phút.'); }
  }

  // Bản thay thế google.script.* chạy BÊN TRONG khung: gọi Web App, báo khung ngoài khi đổi trang / đổi thanh địa chỉ.
  function shim() {
    return '<script>(function(){var P=parent,EXEC=' + JSON.stringify(EXEC) + ',RE=' + APP_RE.toString() + ';' +
      'function call(fn,args,ok,fail){fetch(EXEC,{method:"POST",credentials:"omit",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({bridge:1,fn:fn,args:args})})' +
      '.then(function(r){return r.text();}).then(function(t){var j;try{j=JSON.parse(t);}catch(e){throw Error("Máy chủ chưa trả đúng dữ liệu. Thử lại.");}' +
      'if(j.ok){if(ok)ok(j.value);}else{var x=Error(j.error);if(fail)fail(x);else console.error(x);}})' +
      '.catch(function(e){if(fail)fail(Error(/Failed to fetch|NetworkError|Load failed/i.test(e.message)?"Mất kết nối mạng. Thử lại.":e.message));});}' +
      'function runner(s,f){return new Proxy({},{get:function(_,k){if(k==="withSuccessHandler")return function(h){return runner(h,f);};' +
      'if(k==="withFailureHandler")return function(h){return runner(s,h);};if(k==="withUserObject")return function(){return runner(s,f);};' +
      'if(typeof k!=="string"||k==="then")return undefined;return function(){call(k,Array.prototype.slice.call(arguments),s,f);};}});}' +
      'window.google={script:{get run(){return runner(null,null);},url:{getLocation:function(cb){cb(P.__lpLoc());}},' +
      'history:{push:function(st,q,h){P.__lpHist(q,h,true);},replace:function(st,q,h){P.__lpHist(q,h,false);},setChangeHandler:function(fn){P.__lpOnPop(fn);}},' +
      'host:{close:function(){},setHeight:function(){},setWidth:function(){},editor:{focus:function(){}},origin:location.origin}}};' +
      'function rel(h){var m=RE.exec(h||"");return m?h.slice(m[0].length):null;}' +
      'document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest&&ev.target.closest("a[href]");if(!a||ev.defaultPrevented)return;' +
      'if(/^about:srcdoc/.test(a.href)){ev.preventDefault();var id=a.hash.slice(1),el=id&&document.getElementById(id);if(el)el.scrollIntoView();return;}' +
      'var r=rel(a.href);if(r==null)return;ev.preventDefault();P.__lpGo(r,a.target==="_blank"||ev.ctrlKey||ev.metaKey);},false);' +
      'window.addEventListener("submit",function(ev){var f=ev.target;if(ev.defaultPrevented||!f||rel(f.action)==null)return;ev.preventDefault();P.__lpPost(f,rel(f.action));},false);' +
      'var wo=window.open;window.open=function(u,t){var r=rel(String(u||""));if(r!=null){P.__lpGo(r,t==="_blank");return null;}return wo.apply(window,arguments);};' +
      '})();<\/script>';
  }
  function show(j) {
    var html = String(j.html || ''), s = shim();
    html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (m) { return m + s; }) : s + html;
    if (j.title) document.title = j.title;
    onPop = null;
    var f = document.createElement('iframe');
    f.title = j.title || 'BDPOC'; f.setAttribute('allow', 'clipboard-write');
    f.srcdoc = html;
    f.onload = function () { var b = document.getElementById('boot'); if (b) b.hidden = true; try { f.contentWindow.focus(); } catch (e) {} };
    if (frame) frame.remove();
    document.body.appendChild(f); frame = f;
  }
  async function load(search) {
    status('Đang mở…');
    var u = new URLSearchParams(search || location.search); u.set('raw', '1');
    try { show(await getJson(await fetch(EXEC + '?' + u.toString(), { credentials: 'omit' }))); }
    catch (e) { status(/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Không kết nối được máy chủ. Kiểm tra mạng rồi bấm Thử lại.' : e.message, true); }
  }
  async function post(form, rel) {
    var body = new URLSearchParams(new FormData(form)); body.set('raw', '1');
    new URLSearchParams(rel.replace(/^\?/, '')).forEach(function (v, k) { if (!body.has(k)) body.set(k, v); });
    status('Đang xử lý…');
    try { show(await getJson(await fetch(EXEC, { method: 'POST', body: body, credentials: 'omit' }))); }
    catch (e) { status(e.message, true); }
  }

  // Gọi từ khung trong.
  window.__lpLoc = function () { return params(); };
  window.__lpHist = function (q, h, push) {
    var url = BASE + qs(q) + (h ? '#' + h : '');
    if (push) history.pushState(q || {}, '', url); else history.replaceState(q || {}, '', url);
  };
  window.__lpOnPop = function (fn) { onPop = fn; };
  window.__lpGo = function (rel, newTab) {
    var url = BASE + (rel.charAt(0) === '?' ? rel : rel ? '?' + rel.replace(/^[/?]+/, '') : '');
    if (newTab) window.open(url, '_blank', 'noopener'); else location.assign(url);
  };
  window.__lpPost = post;
  window.addEventListener('popstate', function (ev) {
    if (onPop) { try { onPop({ state: ev.state, location: params() }); return; } catch (e) {} }
    load();
  });
  document.querySelector('#boot .retry').onclick = function () { load(); };
  if (!EXEC) status('Chưa cấu hình địa chỉ Web App.', true); else load();
})();
