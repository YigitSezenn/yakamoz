const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const az = matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---- üst çubuk: açılıştaki düğme görünmeyince dolar
new IntersectionObserver((e) => $("#ust").classList.toggle("dolu", !e[0].isIntersecting)).observe($("#ac .indir"));

// ---- takvim: yaprak sayfa kaydıkça kopar, düğme bir sonrakine kaydırır
{
  const T = $("#takvim"), Y = $$(".yaprak"), R = $$(".mevsimler img"), d = $(".kopar"), n = Y.length;
  let simdi = -1;
  Y.forEach((y, i) => (y.style.zIndex = n - i));
  d.style.zIndex = n + 1;
  const adim = () => (T.offsetHeight - innerHeight) / n;
  const bak = () => {
    const i = Math.max(0, Math.min(n - 1, Math.floor((scrollY - T.offsetTop) / adim())));
    if (i === simdi) return;
    simdi = i;
    Y.forEach((y, k) => (y.classList.toggle("gitti", k < i), (y.inert = k !== i)));
    R.forEach((r, k) => (k <= i + 1 && (r.loading = "eager"), r.classList.toggle("var", k <= i)));
    d.textContent = i === n - 1 ? "Yılı baştan al" : "Yaprağı kopar";
  };
  addEventListener("scroll", bak, { passive: true });
  addEventListener("resize", bak);
  bak();
  d.onclick = () => scrollTo({ top: T.offsetTop + adim() * (((simdi + 1) % n) + 0.4), behavior: az ? "auto" : "smooth" });
}

// ---- meydan: köylüler
const O = {hacer:["Hacer Teyze","Bakkal",["Dün dükkânı kapattım, bir baktım anahtar cebimde değil kapıda. Yirmi yıldır böyle.","Melek'in böreğini yedin mi? Benim tarifim ama söylemez.","Rıza her sabah çay içmeye gelir, bir kelime etmeden gider. Alıştım.","Veresiye defterim var ama size açmam. Açarsam kapanmaz."]],
  demir: ["Demir Usta","Demirci",["Sabah konuşmam pek. Öğlen gel, yine konuşmam.","Bekir'le çivi yüzünden kavga ettik. O da haklıydı ama söylemedim.","Bir kere altın bir yüzük yaptım. Kime olduğunu sorma."]],
  melek: ["Melek","Lokantacı",["Demir Usta her gün aynı yemeği ister. Ben de her gün değiştiririm.","Tuzu en son atarım, sinirliysem hiç atmam.","Ellerim soğan kokuyor, tokalaşmayalım."]],
  bekir: ["Bekir Usta","Marangoz",["Bir sandalye yaptım, üç ayaklı. Dördüncüyü unutmuşum, kimse söylemedi.","Demir'in çivisi sağlam, inadı daha sağlam.","Kalemim kulağımda, bütün gün onu aradım."]],
  ozan: ["Ozan","Çoban",["Keçi şapkamı yedi. Yenisini aldım, onu da beğendi.","Koyun saymak uyku getirir derler. Ben işteyim, uyuyamam.","Tavuklar dedikodu yapar, dikkatli dinle."]],
  riza: ["Kaptan Rıza","Balıkçı",["Bir keresinde kolum kadar levrek tuttum. Kısa kolumdan bahsediyorum.","Teknenin adı yok. Ad verirsem satamam.","Hacer'in çayı koydaki en iyi çaydır. Ona söyleme, zam yapar.","Fenere bakıyorum alışkanlıktan. Belki bir gün yanar."]],
  defne: ["Defne","Müze sorumlusu",["Gece denizde ışıldayan canlılar var. Adı yakamoz.","Kaptan Rıza bana bir harita çizdi. Kuzeyi yanlış ama hikâyesi güzel.","Kitap okurken yürüdüm, direğe çarptım. Direk özür dilemedi."]]};
{
  const SIRA = ["hacer", "demir", "riza", "melek", "bekir", "defne", "ozan"], res = new Image();
  const yuz = $("#yuz").getContext("2d"), laf = $("#laf"), ip = {};
  let kim = "hacer", z = 0, tam = "";
  const ciz = (c, k, f = 0) => (c.clearRect(0, 0, 48, 48), c.drawImage(res, f * 48, SIRA.indexOf(k) * 48, 48, 48, 0, 0, 48, 48));
  const yaz = (i) => {
    const g = document.createElement("span");
    ((g.className = "gizli"), (g.textContent = tam.slice(i)));
    laf.replaceChildren(tam.slice(0, i), g);
  };
  const bitir = () => (clearInterval(z), (z = 0), (laf.textContent = tam), ciz(yuz, kim));
  const soyle = () => {
    const [ad, is, L] = O[kim];
    ((tam = L[(ip[kim] || 0) % L.length]), ($("#ad").textContent = ad), ($("#is").textContent = is), clearInterval(z));
    if (az) return bitir();
    let i = 0;
    z = setInterval(() => { yaz(++i); ciz(yuz, kim, [0, 1, 2, 1][(i >> 1) % 4]); i >= tam.length && bitir(); }, 26);
  };
  res.onload = () => (ciz(yuz, kim), $$(".kimler canvas").forEach((c) => ciz(c.getContext("2d"), c.dataset.yuz)));
  res.src = "gorsel/yuzler.png";
  for (const b of $$(".kimler button")) b.onclick = () => {
    ((kim = b.dataset.kim), $$(".kimler button").forEach((q) => q.setAttribute("aria-pressed", q === b)), soyle());
  };
  $("#devam").onclick = () => (z ? bitir() : ((ip[kim] = (ip[kim] || 0) + 1), soyle()));
}

// ---- kareler
{
  const b = $("#buyuk");
  for (const k of $$(".kare")) k.onclick = () => {
    const i = $("img", k), r = $("img", b);
    ((r.src = i.src), (r.alt = i.alt), ($("p", b).textContent = $("span", k).textContent), b.showModal());
  };
  b.onclick = () => b.close();
}

// ---- yakamoz: suya dokunan yer ışıldar. Nokta yalnız suya düşer; su, görüntünün mavi yerleridir
{
  const ac = $("#ac"), res = $("#ac .zemin"), k = $("#su"), c = k.getContext("2d"), P = 4;
  let su = null, w = 0, h = 0, L = [], son = 0, don = 0, gor = true;
  const kur = () => {
    if (!ac.clientWidth || !ac.clientHeight) return; // arka planda açılan sekmede boyut henüz sıfır
    ((w = k.width = Math.ceil(ac.clientWidth / P)), (h = k.height = Math.ceil(ac.clientHeight / P)));
    const m = document.createElement("canvas"), q = m.getContext("2d", { willReadFrequently: true });
    ((m.width = w), (m.height = h));
    const o = Math.max(w / res.naturalWidth, h / res.naturalHeight), [px, py] = getComputedStyle(res).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    q.drawImage(res, (w - res.naturalWidth * o) * px, (h - res.naturalHeight * o) * py, res.naturalWidth * o, res.naturalHeight * o);
    const v = q.getImageData(0, 0, w, h).data;
    su = new Uint8Array(w * h);
    for (let i = 0; i < su.length; i++) su[i] = v[i * 4 + 2] > 74 && v[i * 4 + 2] > v[i * 4] * 2.6 ? 1 : 0;
  };
  const serp = (x, y, n, r) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, u = Math.sqrt(Math.random()) * r, X = Math.round(x + Math.cos(a) * u * 1.7), Y = Math.round(y + Math.sin(a) * u);
      X >= 0 && Y >= 0 && X < w && Y < h && su[Y * w + X] && L.push([X, Y, performance.now() + Math.random() * 160, 700 + Math.random() * 1500, Math.random()]);
    }
    L.length > 1400 && L.splice(0, L.length - 1400);
    don || (don = requestAnimationFrame(ciz));
  };
  const ciz = (t) => {
    c.clearRect(0, 0, w, h);
    L = L.filter((p) => t < p[2] + p[3]);
    for (const [x, y, b, s, r] of L) {
      if (t < b) continue;
      const g = 1 - (t - b) / s;
      c.globalAlpha = Math.min(1, g * 1.5) * (Math.sin(t / 90 + r * 40) > -0.4 ? 1 : 0.35);
      c.fillStyle = r > 0.82 ? "#fff" : r > 0.4 ? "#5df2e0" : "#2ba6ff";
      c.fillRect(x + Math.round(Math.sin(t / 700 + r * 9)), y, r > 0.7 ? 2 : 1, 1);
    }
    don = L.length && gor ? requestAnimationFrame(ciz) : 0;
  };
  const dokun = (e) => {
    if (!su || e.timeStamp - son < 22) return;
    son = e.timeStamp;
    const r = ac.getBoundingClientRect();
    serp((e.clientX - r.left) / P, (e.clientY - r.top) / P, e.type === "pointerdown" ? 90 : 14, e.type === "pointerdown" ? 17 : 7);
  };
  const hazir = () => {
    new ResizeObserver(kur).observe(ac);
    ac.addEventListener("pointermove", dokun);
    ac.addEventListener("pointerdown", dokun);
    new IntersectionObserver((e) => ((gor = e[0].isIntersecting), gor && L.length && !don && (don = requestAnimationFrame(ciz)))).observe(ac);
    // kendi hâline bırakınca arada bir balık sürüsü geçer
    az || setInterval(() => gor && !document.hidden && serp(w * (0.1 + Math.random() * 0.8), h * (0.35 + Math.random() * 0.55), 46, 13), 2600);
  };
  res.complete && res.naturalWidth ? hazir() : res.addEventListener("load", hazir);
}
