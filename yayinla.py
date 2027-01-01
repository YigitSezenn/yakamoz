"""Yeni sürüm çıkarır: dosyayı GitHub'a yükler, indirme sayfasını günceller.

  py yayinla.py yakamoz 3.18.1 "C:/yol/Nergis-Kurulum-3.18.1.exe" "İlk yenilik." "İkinci yenilik."
                              yanında aynı dosyanın Yakamoz-Kurulum- adlı kopyası da durmalı;
                              3.18.0 ve öncesi güncellemeyi o adla arar
  py yayinla.py sayfa        yalnız index.html'i yeniden üretir
"""
import datetime, hashlib, html, json, os, pathlib, re, subprocess, sys

KOK = pathlib.Path(__file__).resolve().parent
DEPO = "YigitSezenn/yakamoz"
AD = {"yakamoz": "Nergis"}
AY = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()


def calistir(*k):
    r = subprocess.run(k, cwd=KOK, capture_output=True, text=True, encoding="utf8")
    if r.returncode:
        sys.exit(f"Durdu: {' '.join(k[:3])}\n{r.stderr.strip()}")
    return r.stdout.strip()


def boyut(b):
    return f"{b / 1e9:.2f} GB".replace(".", ",") if b >= 1e9 else f"{b / 1e6:.0f} MB"


def sayfa(veri):
    s = (KOK / "sablon.html").read_text("utf8")
    for ad, v in veri.items():
        t = datetime.date.fromisoformat(v["tarih"])
        for k, d in {
            "adres": f"https://github.com/{DEPO}/releases/download/{ad}-{v['surum']}/{v['dosya']}",
            "surum": re.sub(r"\.0$", "", v["surum"]),
            "boyut": boyut(v["boyut"]),
            "tarih": f"{t.day} {AY[t.month - 1]} {t.year}",
            "yenilik": "".join(f"<li>{html.escape(y)}</li>" for y in v["yenilik"]),
        }.items():
            s = s.replace("{{%s.%s}}" % (ad, k), d)
    if "{{" in s:
        sys.exit("Şablonda doldurulmamış yer kaldı.")
    (KOK / "index.html").write_text(s, "utf8", newline="\n")


def main():
    yol = KOK / "surumler.json"
    veri = json.loads(yol.read_text("utf8"))
    if sys.argv[1:] == ["sayfa"]:
        return sayfa(veri)
    if len(sys.argv) < 5 or sys.argv[1] not in AD or not re.fullmatch(r"\d+\.\d+\.\d+", sys.argv[2]):
        sys.exit(__doc__)
    ad, surum, dosya, yenilik = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]).resolve(), sys.argv[4:]
    if not re.fullmatch(r"[A-Za-z0-9._-]+", dosya.name):
        sys.exit("Dosya adında yalnız harf, rakam, nokta ve tire olsun; GitHub diğerlerini değiştirir.")
    if dosya.stat().st_size >= 2**31:
        sys.exit("Dosya 2 GB'tan büyük, GitHub kabul etmez.")
    if dosya.name != f"Nergis-Kurulum-{surum}.exe":
        sys.exit(f"Dosyanın adı Nergis-Kurulum-{surum}.exe olmalı.")
    eski = dosya.with_name(f"Yakamoz-Kurulum-{surum}.exe")
    def ozeti(d):
        with d.open("rb") as f:
            return "sha256:" + hashlib.file_digest(f, "sha256").hexdigest()
    ozet = ozeti(dosya)
    if not eski.exists() or ozeti(eski) != ozet:
        sys.exit(f"{eski.name} yok ya da {dosya.name} ile aynı değil.")
    calistir("git", "pull", "--ff-only")
    etiket = f"{ad}-{surum}"
    print("Yükleniyor:", dosya.name, boyut(dosya.stat().st_size), flush=True)
    calistir("gh", "release", "create", etiket, str(dosya), str(eski), "-R", DEPO, "--title", f"{AD[ad]} {surum}",
             "--notes", "\n".join("- " + y for y in yenilik))
    uzak = json.loads(calistir("gh", "release", "view", etiket, "-R", DEPO, "--json", "assets"))["assets"]
    if {u["name"]: u["digest"] for u in uzak} != {dosya.name: ozet, eski.name: ozet}:
        sys.exit("Yüklenen dosya buradakiyle aynı değil. Sayfa değiştirilmedi.")
    veri[ad] = {"surum": surum, "tarih": datetime.date.today().isoformat(), "dosya": dosya.name,
                "boyut": dosya.stat().st_size, "yenilik": yenilik}
    yol.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + "\n", "utf8", newline="\n")
    sayfa(veri)
    calistir("git", "add", "surumler.json", "index.html")
    ek = ["-m", "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"] if os.environ.get("CLAUDECODE") else []
    calistir("git", "commit", "-m", f"{AD[ad]} {surum}", *ek)
    calistir("git", "push")
    print("Bitti: https://yigitsezenn.github.io/yakamoz/ (bir iki dakikada yenilenir)")


main()
