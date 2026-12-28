const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
// bilgisayarda "hareketi azalt" açıksa sahneler durur; ziyaretçi düğmeyle kendisi açıp kapatır
const az = !document.documentElement.classList.contains("hareket");
$("#hareket").textContent = az ? "Hareketi aç" : "Hareketi durdur";
$("#hareket").onclick = () => { try { localStorage.hareket = az ? "1" : "0"; } catch {} location.reload(); };
if (!az) {
  // hareketli sahne, bölümüne yaklaşınca durağanın yerine geçer
  const g = new IntersectionObserver((E) => E.forEach((e) => {
    if (!e.isIntersecting) return;
    g.unobserve(e.target);
    for (const i of $$("[data-h]", e.target)) { const y = new Image(); ((y.onload = () => (i.src = y.src)), (y.src = i.dataset.h)); }
  }), { rootMargin: "500px" });
  $$("main > section").forEach((b) => $("[data-h]", b) && g.observe(b));
}
const bas = (L, b) => L.forEach((q) => q.setAttribute("aria-pressed", q === b));

// ---- üst çubuk: açılıştaki düğme görünmeyince dolar
new IntersectionObserver((e) => $("#ust").classList.toggle("dolu", !e[0].isIntersecting)).observe($("#ac .indir"));

// ---- takvim: yaprak tıklayınca, çekince ya da mevsim seçince kopar. Kaydırmaya dokunmaz
{
  const Y = $$(".yaprak"), R = $$(".mevsimler img"), M = $$(".secim div button"), d = $(".kopar"), n = Y.length;
  let simdi = 0, z = 1;
  Y.forEach((y, i) => ((y.style.zIndex = n - i), (y.inert = i > 0)));
  R[0].className = "var";
  // sıradaki mevsim, bölüme yaklaşınca iner
  new IntersectionObserver((e, g) => e[0].isIntersecting && (g.disconnect(), R.forEach((r) => (r.loading = "eager"))), { rootMargin: "400px" }).observe($("#takvim"));
  const git = (i, dx = 0) => {
    if (i === simdi) return;
    const once = simdi;
    simdi = i;
    Y.forEach((y, k) => {
      const vardi = !y.classList.contains("gitti");
      ((y.inert = k !== i), y.getAnimations().forEach((a) => a.cancel()));
      if (k < i && vardi && !az) {
        const yon = dx < 0 ? -1 : 1;
        y.animate([{ transform: `translate(${dx}px,${Math.abs(dx) * 0.12}px) rotate(${dx * 0.05}deg)`, visibility: "visible" }, { transform: `translate(${dx + yon * 90}px,120px) rotate(${yon * 16}deg)`, visibility: "visible", offset: 0.35 }, { transform: `translate(${dx + yon * 260}px,115vh) rotate(${yon * 58}deg)`, visibility: "visible" }], { duration: 950, delay: (k - once) * 90, fill: "backwards", easing: "cubic-bezier(.4,.1,.8,.6)" });
      }
      (y.classList.toggle("gitti", k < i), (y.style.transform = ""));
    });
    const r = R[i];
    ((r.style.zIndex = ++z), r.classList.add("var"));
    const sil = () => simdi === i && R.forEach((q) => q !== r && q.classList.remove("var"));
    az ? sil() : (r.animate([{ clipPath: "circle(0% at 22% 45%)" }, { clipPath: "circle(125% at 22% 45%)" }], { duration: 1100, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = sil);
    (bas(M, M[i]), (d.textContent = i === n - 1 ? "Yılı baştan al" : "Yaprağı kopar"));
  };
  d.onclick = () => git((simdi + 1) % n);
  M.forEach((b, i) => (b.onclick = () => git(i)));
  for (const y of Y) {
    let x0 = null, dx = 0;
    y.onpointerdown = (e) => { if (e.button) return; ((x0 = e.clientX), (dx = 0), y.setPointerCapture(e.pointerId)); };
    y.onpointermove = (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      y.style.transform = `translate(${dx}px,${Math.abs(dx) * 0.12}px) rotate(${dx * 0.05}deg)`;
    };
    const birak = (e) => {
      if (x0 === null) return;
      x0 = null;
      if (e.type === "pointerup" && Math.abs(dx) > 90 && simdi < n - 1) return git(simdi + 1, dx);
      const t = y.style.transform;
      y.style.transform = "";
      !az && t && y.animate([{ transform: t }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    };
    y.onpointerup = y.onpointercancel = birak;
  }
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
  const SIRA = ["hacer", "demir", "riza", "melek", "bekir", "defne", "ozan"], res = new Image(), S = $("#koy .sahne"), B = $$(".kimler button");
  const yuz = $("#yuz").getContext("2d"), laf = $("#laf"), ip = {};
  let kim = "hacer", z = 0, tam = "";
  const ciz = (f = 0) => (yuz.clearRect(0, 0, 48, 48), yuz.drawImage(res, f * 48, SIRA.indexOf(kim) * 48, 48, 48, 0, 0, 48, 48));
  const yaz = (i) => {
    const g = document.createElement("span");
    ((g.className = "gizli"), (g.textContent = tam.slice(i)));
    laf.replaceChildren(tam.slice(0, i), g);
  };
  const bitir = () => (clearInterval(z), (z = 0), (laf.textContent = tam), ciz());
  const soyle = () => {
    const [ad, is, L] = O[kim];
    ((tam = L[(ip[kim] || 0) % L.length]), ($("#ad").textContent = ad), ($("#is").textContent = is), clearInterval(z));
    if (az) return bitir();
    let i = 0;
    z = setInterval(() => { yaz(++i); ciz([0, 1, 2, 1][(i >> 1) % 4]); i >= tam.length && bitir(); }, 26);
  };
  res.onload = () => ciz();
  res.src = "gorsel/yuzler.png";
  bas(B, B[0]);
  for (const b of B) b.onclick = () => {
    if (kim === b.dataset.kim) ip[kim] = (ip[kim] || 0) + 1;
    ((kim = b.dataset.kim), bas(B, b), soyle());
    // kamera seçtiğin köylüye yaklaşır
    (S.style.setProperty("--ox", b.style.left), S.style.setProperty("--oy", b.style.top), S.style.setProperty("--z", 1.22));
  };
  $("#devam").onclick = () => (z ? bitir() : ((ip[kim] = (ip[kim] || 0) + 1), soyle()));
}

// ---- fener: her kandil kendi renginde bir huzme verir, altısı birden yanınca final
{
  const F = $("#fener"), S = $(".sahne", F), k = $("#isik"), c = k.getContext("2d"), B = $$(".kandiller button"), soz = $("#kansoz"), ilk = soz.textContent, son = $("#sondur");
  const X = 416, Y0 = 53, YAN = [];
  let film = null, don = 0, gor = false;
  const ciz = (t) => {
    c.clearRect(0, 0, 512, 288);
    const a = az ? 2.6 : t / 2600;
    YAN.forEach((b, i) => {
      const g = a + (i / YAN.length) * Math.PI * 2;
      const y = c.createRadialGradient(X, Y0, 4, X, Y0, 330);
      ((c.globalAlpha = 0.75), y.addColorStop(0, b.dataset.r), y.addColorStop(1, "#0000"), (c.fillStyle = y));
      (c.beginPath(), c.moveTo(X, Y0), c.lineTo(X + Math.cos(g - 0.13) * 700, Y0 + Math.sin(g - 0.13) * 434), c.lineTo(X + Math.cos(g + 0.13) * 700, Y0 + Math.sin(g + 0.13) * 434), c.fill());
    });
    if (YAN.length) {
      const r = 12 + YAN.length * 5, y = c.createRadialGradient(X, Y0, 0, X, Y0, r);
      ((c.globalAlpha = 1), y.addColorStop(0, "#fff0c0"), y.addColorStop(0.35, "#ffdf90a0"), y.addColorStop(1, "#0000"), (c.fillStyle = y), c.fillRect(X - r, Y0 - r, r * 2, r * 2));
    }
    don = !az && gor && YAN.length && YAN.length < 6 ? requestAnimationFrame(ciz) : 0;
  };
  const yenile = () => (cancelAnimationFrame(don), (don = 0), ciz(performance.now()));
  new IntersectionObserver((e) => ((gor = e[0].isIntersecting), gor && !don && yenile())).observe(F);
  const bitti = () => {
    if (!film) {
      film = new Image(512, 288);
      ((film.className = "final"), (film.alt = "Fener yandı, köylüler altında toplandı, havai fişekler patlıyor"), k.before(film));
      film.onload = () => YAN.length === 6 && (void film.offsetWidth, film.classList.add("var"), c.clearRect(0, 0, 512, 288));
      film.src = az ? "gorsel/s-final-d.webp" : "gorsel/s-final.webp";
    } else (film.classList.add("var"), c.clearRect(0, 0, 512, 288));
    ((soz.textContent = "Altısı da yandı. Köylü fenerin altına toplandı, uzakta bir gemi düdüğünü çalıyor."), (son.hidden = false));
  };
  for (const b of B) b.onclick = () => {
    const i = YAN.indexOf(b);
    i < 0 ? YAN.push(b) : YAN.splice(i, 1);
    b.setAttribute("aria-pressed", i < 0);
    (film?.classList.remove("var"), (son.hidden = true));
    soz.textContent = i < 0 ? b.dataset.soz : YAN.length ? "Bu kandil söndü." : ilk;
    (yenile(), YAN.length === 6 && bitti());
  };
  son.onclick = () => ((YAN.length = 0), B.forEach((b) => b.setAttribute("aria-pressed", false)), film?.classList.remove("var"), (son.hidden = true), (soz.textContent = ilk), yenile(), B[0].focus());
}

// ---- kareler
{
  const B = $$(".sekme button"), K = $$(".kareler figure");
  B.forEach((b, i) => (b.onclick = () => (bas(B, b), K.forEach((k, j) => k.classList.toggle("var", j === i)))));
}

// ---- yakamoz: gece olunca suya dokunan yer ışıldar. Su, gece görüntüsünün mavi yerleridir
{
  const ac = $("#ac"), k = $("#su"), c = k.getContext("2d"), w = 512, h = 288, res = new Image();
  let su = null, L = [], son = 0, don = 0, gor = true;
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
      c.fillStyle = r > 0.8 ? "#fff" : r > 0.4 ? "#5df2e0" : "#2ba6ff";
      c.fillRect(x + Math.round(Math.sin(t / 700 + r * 9)), y, r > 0.7 ? 2 : 1, 1);
    }
    don = L.length && gor ? requestAnimationFrame(ciz) : 0;
  };
  const dokun = (e) => {
    if (e.timeStamp - son < 22) return;
    son = e.timeStamp;
    const r = k.getBoundingClientRect(), b = e.type === "pointerdown";
    serp(((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h, b ? 70 : 12, b ? 14 : 6);
  };
  res.onload = () => {
    const m = document.createElement("canvas"), q = m.getContext("2d");
    ((m.width = w), (m.height = h), q.drawImage(res, 0, 0));
    const v = q.getImageData(0, 0, w, h).data;
    su = Uint8Array.from({ length: w * h }, (_, i) => +(v[i * 4 + 2] > 74 && v[i * 4 + 2] > v[i * 4] * 2.6));
    setTimeout(() => {
      (ac.addEventListener("pointermove", dokun), ac.addEventListener("pointerdown", dokun));
      new IntersectionObserver((e) => ((gor = e[0].isIntersecting), gor && L.length && !don && (don = requestAnimationFrame(ciz)))).observe(ac);
      // kendi hâline bırakınca arada bir balık sürüsü geçer
      az || (serp(150, 200, 260, 60), setInterval(() => gor && !document.hidden && serp(Math.random() * w, 110 + Math.random() * 170, 40, 11), 2400));
    }, az ? 0 : 5200);
  };
  res.src = "gorsel/s-kiyi2-d.webp";
}
