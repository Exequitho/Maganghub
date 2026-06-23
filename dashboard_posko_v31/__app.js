
/* =======================================
   V3 SAFE PATCH (JS ONLY)
   Non-destructive enhancements:
   - Sidebar toggle spacing safe
   - Play Slide / Stop Slide
   - Fullscreen toggle text change
   - Refresh no cache
   - Toast notification
   ======================================= */

(function(){

/* ========= TOAST ========= */
function ensureToast(){
    if(document.getElementById('v3Toast')) return;
    const t = document.createElement('div');
    t.id = 'v3Toast';
    t.style.cssText = `
        position:fixed;
        bottom:24px;
        right:24px;
        background:#1f2937;
        color:#fff;
        padding:10px 16px;
        border-radius:10px;
        font-size:14px;
        opacity:0;
        transform:translateY(8px);
        transition:.25s;
        z-index:9999;
        box-shadow:0 10px 25px rgba(0,0,0,.25);
    `;
    document.body.appendChild(t);
}

function showToast(msg){
    ensureToast();
    const t = document.getElementById('v3Toast');
    t.innerText = msg;
    t.style.opacity = 1;
    t.style.transform = 'translateY(0)';
    setTimeout(()=>{
        t.style.opacity = 0;
        t.style.transform = 'translateY(8px)';
    }, 1800);
}


/* ========= PLAY / STOP SLIDE ========= */
let slideTimer = null;
let slideIndex = 0;

function getKawasanList(){
    // Compatible with most v3 structures
    if(window.KAWASAN_LIST) return window.KAWASAN_LIST;
    if(window.DATA && DATA.kawasan) return DATA.kawasan;
    return [];
}

function startSlide(){
    const list = getKawasanList();
    if(!list.length || slideTimer) return;

    showToast('Memulai slideshow');

    slideTimer = setInterval(()=>{
        slideIndex = (slideIndex + 1) % list.length;

        if(window.renderDetail){
            renderDetail(list[slideIndex].kode || list[slideIndex]);
        }
    }, 15000);
}

function stopSlide(){
    if(!slideTimer) return;
    clearInterval(slideTimer);
    slideTimer = null;
    showToast('Slideshow berhenti');
}


/* ========= FULLSCREEN TOGGLE ========= */
function initFullscreen(btn){
    if(!btn) return;

    function updateText(){
        if(document.fullscreenElement){
            btn.innerHTML = '⤢ Tutup Fullscreen';
        }else{
            btn.innerHTML = '⛶ Fullscreen';
        }
    }

    btn.addEventListener('click', ()=>{
        if(!document.fullscreenElement){
            document.documentElement.requestFullscreen();
        }else{
            document.exitFullscreen();
        }
        setTimeout(updateText, 100);
    });

    document.addEventListener('fullscreenchange', updateText);
    updateText();
}


/* ========= REFRESH NO CACHE ========= */
function initRefresh(btn){
    if(!btn) return;
    btn.addEventListener('click', ()=>{
        location.href = location.pathname + '?v=' + Date.now();
    });
}


/* ========= AUTO BIND BUTTONS ========= */
window.addEventListener('DOMContentLoaded', ()=>{

    // flexible selectors (so it won't break v3)
    const playBtn  = document.querySelector('#playSlide, #playBtn, .btn-play');
    const stopBtn  = document.querySelector('#stopSlide, #stopBtn, .btn-stop');
    const fsBtn    = document.querySelector('#fullscreenBtn, #fsBtn, .btn-fullscreen');
    const refBtn   = document.querySelector('#refreshBtn, #btnRefresh, .btn-refresh');

    if(playBtn) playBtn.addEventListener('click', startSlide);
    if(stopBtn) stopBtn.addEventListener('click', stopSlide);

    initFullscreen(fsBtn);
    initRefresh(refBtn);

});

})(); 
