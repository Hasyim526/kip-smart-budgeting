const KEY = "kipSmartBudgeting_v1";
const defaultState = {profile:{name:"",fund:0,start:"",end:""},alloc:{needs:50,study:20,savings:15,emergency:15},transactions:[],schedules:[]};
let state = loadState();
function loadState(){try{return {...defaultState,...JSON.parse(localStorage.getItem(KEY)||"{}")};}catch{return structuredClone(defaultState)}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render();}
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n)||0);
const dateToday = () => new Date().toISOString().slice(0,10);
function daysBetween(a,b){if(!a||!b)return 0;return Math.max(1,Math.ceil((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000)+1);}
function total(type){return state.transactions.filter(t=>t.type===type).reduce((s,t)=>s+Number(t.amount),0);}
function balance(){return Number(state.profile.fund||0)+total("income")-total("expense");}
function remainingDays(){return state.profile.end?Math.max(1,daysBetween(dateToday(),state.profile.end)):1;}
function safeToday(){return Math.max(0,balance()/remainingDays());}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600);}
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function go(page){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));const titles={dashboard:"Dashboard",allocation:"Alokasi Dana",transactions:"Transaksi",reports:"Laporan & Evaluasi",schedule:"Jadwal Pencairan"};$("pageTitle").textContent=titles[page]||"Dashboard";$("sidebar").classList.remove("open");render();}
document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("settingsBtn").addEventListener("click",()=>{go("allocation");$("studentName").focus();});
function applyProfile(name,fund,start,end){if(new Date(end)<new Date(start)){showToast("Tanggal akhir harus setelah tanggal mulai.");return false;}state.profile={name,fund:Number(fund),start,end};save();$("welcomeModal").classList.remove("show");showToast("Pengaturan dana berhasil disimpan.");return true;}
$("welcomeForm").addEventListener("submit",e=>{e.preventDefault();applyProfile($("welcomeName").value.trim(),$("welcomeFund").value,$("welcomeStart").value,$("welcomeEnd").value);});
$("fundForm").addEventListener("submit",e=>{e.preventDefault();applyProfile($("studentName").value.trim(),$("fundInput").value,$("startDate").value,$("endDate").value);});
function readAlloc(){return {needs:Number($("pctNeeds").value),study:Number($("pctStudy").value),savings:Number($("pctSavings").value),emergency:Number($("pctEmergency").value)};}
["pctNeeds","pctStudy","pctSavings","pctEmergency"].forEach(id=>$(id).addEventListener("input",()=>{const a=readAlloc();const n=Object.values(a).reduce((x,y)=>x+y,0);$("pctTotal").textContent=n+"%";$("pctTotal").style.color=n===100?"#25845a":"#c75b5b";}));
$("allocationForm").addEventListener("submit",e=>{e.preventDefault();const a=readAlloc();if(Object.values(a).some(x=>x<0)||Object.values(a).reduce((x,y)=>x+y,0)!==100){showToast("Total persentase alokasi harus tepat 100%.");return;}state.alloc=a;save();showToast("Alokasi dana berhasil disimpan.");});
$("transactionDate").value=dateToday();$("scheduleDate").value=dateToday();
$("transactionForm").addEventListener("submit",e=>{e.preventDefault();const amount=Number($("transactionAmount").value);if(!amount||amount<=0){showToast("Masukkan nominal transaksi yang benar.");return;}const type=$("transactionType").value;if(type==="expense"&&amount>balance()){if(!confirm("Nominal pengeluaran lebih besar dari saldo yang tersedia. Tetap simpan?"))return;}state.transactions.unshift({id:Date.now(),type,amount,category:$("transactionCategory").value,date:$("transactionDate").value,note:$("transactionNote").value.trim()});save();e.target.reset();$("transactionDate").value=dateToday();showToast("Transaksi berhasil dicatat.");});
$("clearTransactions").addEventListener("click",()=>{if(confirm("Hapus seluruh riwayat transaksi? Tindakan ini tidak dapat dibatalkan.")){state.transactions=[];save();showToast("Riwayat transaksi dihapus.");}});
$("scheduleForm").addEventListener("submit",e=>{e.preventDefault();state.schedules.push({id:Date.now(),date:$("scheduleDate").value,amount:Number($("scheduleAmount").value),note:$("scheduleNote").value.trim()});state.schedules.sort((a,b)=>a.date.localeCompare(b.date));save();e.target.reset();$("scheduleDate").value=dateToday();showToast("Jadwal berhasil disimpan.");});
function render(){
 const p=state.profile,exp=total("expense"),inc=total("income"),bal=balance(),fund=Number(p.fund||0),used=Math.max(0,exp),pct=fund?Math.min(100,used/fund*100):0;
 $("profileName").textContent=p.name||"Mahasiswa";$("avatar").textContent=(p.name||"M").charAt(0).toUpperCase();$("greeting").textContent=`Halo, ${p.name||"Mahasiswa"}! 👋`;
 $("totalFund").textContent=money(fund);$("balance").textContent=money(bal);$("totalExpense").textContent=money(exp);$("safeToday").textContent=money(safeToday());
 $("usagePercent").textContent=pct.toFixed(1)+"% terpakai";$("usageBar").style.width=pct+"%";$("usedLabel").textContent=money(used);$("remainingLabel").textContent=money(Math.max(0,fund-used));
 const warning=bal<=0||safeToday()<5000;$("statusMessage").textContent=warning?"Perhatikan kondisi anggaran!":"Anggaran kamu masih aman.";$("statusDot").style.background=warning?"#cf5757":"#36a36f";$("safeExplanation").textContent=p.end?`Batas aman dihitung dari saldo saat ini dibagi ${remainingDays()} hari tersisa hingga akhir periode (${new Date(p.end+"T00:00:00").toLocaleDateString("id-ID")}).`:"Atur tanggal akhir semester untuk menghitung batas aman harian.";
 const recent=state.transactions.slice(0,5);$("recentRows").innerHTML=recent.length?recent.map(rowHTML).join(""):'<tr><td colspan="5" class="empty">Belum ada transaksi.</td></tr>';
 $("transactionRows").innerHTML=state.transactions.length?state.transactions.map(t=>rowHTML(t,true)).join(""):'<tr><td colspan="6" class="empty">Belum ada transaksi.</td></tr>';
 $("transactionCount").textContent=state.transactions.length;
 $("reportIncome").textContent=money(inc);$("reportExpense").textContent=money(exp);$("reportCount").textContent=state.transactions.length;
 renderAlloc();renderReports();renderSchedules();
 if(p.name){$("studentName").value=p.name;$("fundInput").value=p.fund;$("startDate").value=p.start;$("endDate").value=p.end;}
 $("pctNeeds").value=state.alloc.needs;$("pctStudy").value=state.alloc.study;$("pctSavings").value=state.alloc.savings;$("pctEmergency").value=state.alloc.emergency;$("pctTotal").textContent=Object.values(state.alloc).reduce((a,b)=>a+b,0)+"%";
}
function rowHTML(t,withDelete=false){const income=t.type==="income";return `<tr><td>${new Date(t.date+"T00:00:00").toLocaleDateString("id-ID")}</td><td>${escapeHTML(t.note)}</td><td>${escapeHTML(t.category)}</td><td><span class="type-tag ${income?"income":""}">${income?"Pemasukan":"Pengeluaran"}</span></td><td class="${income?"amount-income":"amount-expense"}">${income?"+":"−"} ${money(t.amount)}</td>${withDelete?`<td><button class="text-btn" onclick="deleteTransaction(${t.id})">Hapus</button></td>`:""}</tr>`;}
window.deleteTransaction=id=>{state.transactions=state.transactions.filter(t=>t.id!==id);save();showToast("Transaksi dihapus.");};
function renderAlloc(){const labels=[["Kebutuhan Pokok",state.alloc.needs],["Keperluan Kuliah",state.alloc.study],["Tabungan",state.alloc.savings],["Dana Darurat",state.alloc.emergency]];$("allocationBreakdown").innerHTML=labels.map(([name,pct])=>`<div class="breakdown-card"><span>${name}</span><strong>${money(state.profile.fund*pct/100)}</strong><small>${pct}% dari dana semester</small></div>`).join("");}
function renderReports(){const expenses=state.transactions.filter(t=>t.type==="expense");const groups={};expenses.forEach(t=>groups[t.category]=(groups[t.category]||0)+Number(t.amount));const totalExp=expenses.reduce((s,t)=>s+Number(t.amount),0);const entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]);$("categoryReport").innerHTML=entries.length?entries.map(([name,val])=>`<div class="category-row"><div class="category-label"><span>${escapeHTML(name)}</span><strong>${money(val)}</strong></div><div class="mini-track"><div class="mini-fill" style="width:${totalExp?val/totalExp*100:0}%"></div></div></div>`).join(""):'<p class="empty">Belum ada data pengeluaran.</p>';
 const p=state.profile,spent=total("expense"),b=balance();let msg="Belum cukup data untuk evaluasi. Mulai dengan mengatur dana semester dan mencatat transaksi.";if(p.fund){const ratio=spent/p.fund;msg=`Dana semester: ${money(p.fund)}. Total pengeluaran: ${money(spent)}. Sisa saldo: ${money(b)}. `+(ratio>.8?"Pengeluaran sudah melebihi 80% dana semester. Evaluasi kembali kebutuhan dan kurangi pengeluaran yang tidak mendesak.":ratio>.5?"Lebih dari setengah dana telah digunakan. Tetap pantau anggaran mingguan agar dana cukup sampai akhir semester.":"Penggunaan dana masih relatif terkendali. Pertahankan kebiasaan mencatat transaksi dan sisihkan dana darurat.");}$("evaluation").textContent=msg;}
function renderSchedules(){$("scheduleList").innerHTML=state.schedules.length?state.schedules.map(s=>`<div class="schedule-item"><div><strong>${escapeHTML(s.note)}</strong><small>${new Date(s.date+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}</small></div><strong>${money(s.amount)}</strong></div>`).join(""):'<p class="empty">Belum ada jadwal yang dicatat.</p>';}
if(!state.profile.name||!state.profile.fund){$("welcomeModal").classList.add("show");$("welcomeStart").value=dateToday();const d=new Date();d.setMonth(d.getMonth()+6);$("welcomeEnd").value=d.toISOString().slice(0,10);}
render();
