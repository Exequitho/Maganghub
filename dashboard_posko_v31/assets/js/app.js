
let data;
let rankingChart, detailChart;
let slideTimer = null;
let kawasanList = [];
let currentIndex = 0;

async function loadData(){
    const res = await fetch('data/produksi.json?nocache='+Date.now());
    data = await res.json();
    kawasanList = data.kawasan;
    buildMenu();
    buildSelect();
    renderNational();
}

function buildMenu(){
    const menu = document.getElementById('menu');
    menu.innerHTML = '<a href="#" onclick="renderNational()">Ringkasan Nasional</a>';
    kawasanList.forEach(k=>{
        menu.innerHTML += `<a href="#" onclick="renderDetail('${k.code}')">${k.name}</a>`;
    });
}

function buildSelect(){
    const s = document.getElementById('selectKawasan');
    s.innerHTML='<option value="nasional">Ringkasan Nasional</option>';
    kawasanList.forEach(k=>{
        s.innerHTML+=`<option value="${k.code}">${k.name}</option>`;
    });
    s.onchange = e=>{
        if(e.target.value==='nasional') renderNational();
        else renderDetail(e.target.value);
    };
}

function renderNational(){
    document.getElementById('detailView').classList.add('hidden');
    document.getElementById('nationalView').classList.remove('hidden');

    const total = kawasanList.reduce((a,b)=>a+b.totalPenumpang,0);
    document.getElementById('totalNasional').innerText = total.toLocaleString();
    document.getElementById('jumlahKawasan').innerText = kawasanList.length;

    const labels = kawasanList.map(k=>k.name);
    const values = kawasanList.map(k=>k.totalPenumpang);

    if(rankingChart) rankingChart.destroy();

    rankingChart = new Chart(document.getElementById('rankingChart'),{
        type:'bar',
        data:{labels,datasets:[{label:'Penumpang',data:values,backgroundColor:'#6fa8dc'}]},
        options:{responsive:true,maintainAspectRatio:false}
    });
}

function renderDetail(code){
    const k = kawasanList.find(x=>x.code===code);
    document.getElementById('nationalView').classList.add('hidden');
    document.getElementById('detailView').classList.remove('hidden');

    document.getElementById('detailTotal').innerText = k.totalPenumpang.toLocaleString();
    document.getElementById('detailSarana').innerText = k.totalSarana.toLocaleString();

    if(detailChart) detailChart.destroy();

    detailChart = new Chart(document.getElementById('detailChart'),{
        type:'line',
        data:{labels:k.hari,datasets:[{label:'Penumpang',data:k.trend,borderColor:'#3d6ee8'}]},
        options:{responsive:true,maintainAspectRatio:false}
    });
}

document.getElementById('refreshBtn').onclick = ()=>location.reload(true);

document.getElementById('playBtn').onclick = ()=>{
    if(slideTimer) return;
    slideTimer = setInterval(()=>{
        renderDetail(kawasanList[currentIndex].code);
        currentIndex = (currentIndex+1)%kawasanList.length;
    },5000);
};

document.getElementById('stopBtn').onclick = ()=>{
    clearInterval(slideTimer);
    slideTimer=null;
};

loadData();
