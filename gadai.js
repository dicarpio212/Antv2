const infoKasir = document.querySelector(".kasir .angkaInfo h1");
const infoPenaksir = document.querySelector(".penaksir .angkaInfo h1");
const infoGaleri = document.querySelector(".galeri .angkaInfo h1");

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

let intervalNomor;

function mulaiInterval() {
  if (intervalNomor) return;

  ambilNomor();
  intervalNomor = setInterval(() => {
    ambilNomor();
  }, 250);
}

mulaiInterval();
