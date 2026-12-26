(function () {
  var $ = function (id) { return document.getElementById(id); };
  var PRICE = 5800, MAX = 10, qty = 1;
  var WILAYAS = 'أدرار,الشلف,الأغواط,أم البواقي,باتنة,بجاية,بسكرة,بشار,البليدة,البويرة,تمنراست,تبسة,تلمسان,تيارت,تيزي وزو,الجزائر,الجلفة,جيجل,سطيف,سعيدة,سكيكدة,سيدي بلعباس,عنابة,قالمة,قسنطينة,المدية,مستغانم,المسيلة,معسكر,ورقلة,وهران,البيض,إليزي,برج بوعريريج,بومرداس,الطارف,تندوف,تيسمسيلت,الوادي,خنشلة,سوق أهراس,تيبازة,ميلة,عين الدفلى,النعامة,عين تموشنت,غرداية,غليزان,تيميمون,برج باجي مختار,أولاد جلال,بني عباس,عين صالح,عين قزام,تقرت,جانت,المغير,المنيعة'.split(',');
  WILAYAS.forEach(function (w, i) { var v = String(i + 1).padStart(2, '0') + ' - ' + w; $('wilaya').add(new Option(v, v)); });

  // شريط الطلب يظهر عندما يختفي العرض والنموذج، والفيديو يشتغل عندما يظهر
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    var seen = { hero: true, order: false };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      $('bar').classList.toggle('show', !seen.hero && !seen.order);
    });
    io.observe($('hero')); io.observe($('order'));
    if (!calm) new IntersectionObserver(function (es) {
      var v = $('demo');
      if (es[es.length - 1].isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    }, { threshold: .35 }).observe($('demo'));
  }

  function setQty(n) { qty = Math.min(MAX, Math.max(1, n)); $('qty').textContent = qty; $('total').textContent = qty * PRICE; $('minus').disabled = qty === 1; $('plus').disabled = qty === MAX; }
  $('minus').onclick = function () { setQty(qty - 1); };
  $('plus').onclick = function () { setQty(qty + 1); };
  setQty(1);

  // يرجع الرقم بصيغة 0XXXXXXXXX أو فارغاً إذا كان خاطئاً
  function phone(v) {
    v = v.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/\D/g, '').replace(/^00/, '').replace(/^213/, '').replace(/^0/, '');
    return /^[567]\d{8}$/.test(v) ? '0' + v : '';
  }
  var rules = {
    name: function (v) { return v.length >= 3 ? '' : 'اكتب الاسم واللقب.'; },
    phone: function (v) { return phone(v) ? '' : 'اكتب رقم من 10 أرقام يبدأ بـ 05 أو 06 أو 07.'; },
    wilaya: function (v) { return v ? '' : 'اختر الولاية.'; },
    commune: function (v) { return v.length >= 2 ? '' : 'اكتب اسم البلدية.'; }
  };
  function check(k) {
    var m = rules[k]($(k).value.trim());
    $(k + '-e').textContent = m; $(k).setAttribute('aria-invalid', !!m);
    return !m;
  }
  Object.keys(rules).forEach(function (k) { $(k).addEventListener('change', function () { check(k); }); });

  // نفس الرقم عند إعادة المحاولة حتى لا يُسجَّل الطلب مرتين
  var orderId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  var form = $('form');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (k) { return !check(k); });
    if (bad.length) { $(bad[0]).focus(); return; }
    var st = $('status'), b = $('send');
    st.textContent = '';
    if (!window.ORDER_ENDPOINT) { st.textContent = 'استقبال الطلبات غير مفعّل بعد. طلبك ما تبعثش.'; return; }
    b.disabled = true; b.textContent = 'جاري إرسال الطلب…';
    try {
      var r = await fetch(window.ORDER_ENDPOINT, { method: 'POST', body: JSON.stringify({
        id: orderId, name: $('name').value.trim(), phone: phone($('phone').value), wilaya: $('wilaya').value,
        commune: $('commune').value.trim(), qty: qty, website: form.website.value }) });
      var j = await r.json();
      if (!j.ok) throw new Error(j.error);
      form.style.display = 'none'; $('done').hidden = false; $('done').focus();
    } catch (x) {
      st.textContent = 'ما قدرناش نبعثو الطلب. تأكد من الإنترنت واضغط «أكد الطلب» مرة أخرى.';
      b.disabled = false; b.textContent = 'أكد الطلب';
    }
  });
})();
