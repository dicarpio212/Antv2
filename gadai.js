const infoKasir = document.querySelector(".kasir .angkaInfo h1");
const infoPenaksir = document.querySelector(".penaksir .angkaInfo h1");
const infoGaleri = document.querySelector(".galeri .angkaInfo h1");

function cetak(datakasir, datapenaksir, datagaleri) {
  let confirm = [datakasir, datapenaksir, datagaleri];

  for (let i in confirm) {
    if (String(confirm[i]).length === 1) {
      confirm[i] = `00${String(confirm[i])}`;
    } else if (String(confirm[i]).length === 2) {
      confirm[i] = `0${String(confirm[i])}`;
    } else {
      confirm[i] = `${String(confirm[i])}`;
    }
  }

  return confirm;
}

const linkURL = "https://zjlbzmtcvxmzribjwyfa.supabase.co";
const KEY = "sb_publishable_ly5tE21Mnf921fO0Y4e4bw_nq87kaVg";

const db = supabase.createClient(linkURL, KEY);

async function ambilNomor() {
  const { data, error } = await db
    .from("nomor_antrian")
    .select("kasir, penaksir, galeri")
    .eq("id", 1)
    .single();

  if (error) {
    console.log(error);
    return;
  }

  let dataKasir, dataPenaksir, dataGaleri;

  [dataKasir, dataPenaksir, dataGaleri] = cetak(
    data.kasir,
    data.penaksir,
    data.galeri,
  );

  infoKasir.textContent = dataKasir;
  infoPenaksir.textContent = dataPenaksir;
  infoGaleri.textContent = dataGaleri;
}

ambilNomor();

const daftarSuara = {
  kasir: [],
  penaksir: [],
  galeri: [],
};

// Load seluruh audio
for (let kolom of Object.keys(daftarSuara)) {
  for (let i = 1; i <= 100; i++) {
    daftarSuara[kolom].push(
      new Howl({
        src: [`suara/${kolom}_suara${i}.mp3`],
        preload: true,
      }),
    );
  }
}

console.log(daftarSuara);

// Dengarkan perubahan database
const channelNomor = db
  .channel("perubahan-nomor-antrian")
  .on(
    "postgres_changes",
    {
      event: "UPDATE",
      schema: "public",
      table: "nomor_antrian",
      filter: "id=eq.1",
    },
    (payload) => {
      Howler.stop();

      const dataBaru = payload.new;
      const dataLama = payload.old;

      let baru = [dataBaru.kasir, dataBaru.penaksir, dataBaru.galeri];
      let lama = [dataLama.kasir, dataLama.penaksir, dataLama.galeri];

      let namaKolom = ["kasir", "penaksir", "galeri"];

      for (let i in baru) {
        if (baru[i] !== lama[i]) {
          daftarSuara[namaKolom[i]][baru[i] - 1]?.play();
        }
      }

      const [dataKasir, dataPenaksir, dataGaleri] = cetak(
        dataBaru.kasir,
        dataBaru.penaksir,
        dataBaru.galeri,
      );

      infoKasir.textContent = dataKasir;
      infoPenaksir.textContent = dataPenaksir;
      infoGaleri.textContent = dataGaleri;
    },
  )
  .subscribe((status) => {
    console.log("Status Realtime:", status);
  });
