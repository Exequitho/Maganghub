export async function loadDashboardData() {
    const url = "data/produksi.json?v=" + Date.now();
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal load data: " + res.status);
    return res.json();
}
