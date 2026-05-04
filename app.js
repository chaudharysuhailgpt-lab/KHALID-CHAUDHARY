/* ================== INIT ================== */
let projects = JSON.parse(localStorage.getItem("projects") || "[]");
let role = "admin";

const ADMIN_PASS = "CHAUDHARYDECOR#9833";
const MANAGER_PASS = "CHAUDHARYDECOR#7977";

const today = new Date();
let currentProject = null;
let selectMode = false;

/* ================== SAVE ================== */
function save(){
  localStorage.setItem("projects", JSON.stringify(projects));
}

/* ================== LOGIN ================== */
function enter(){
  const pass = password.value;
  const roleSel = roleSelect.value;

  if(roleSel==="admin" && pass!==ADMIN_PASS) return alert("Wrong Admin password");
  if(roleSel==="manager" && pass!==MANAGER_PASS) return alert("Wrong Manager password");

  role = roleSel;
  roleLabel.innerText = "Role: " + role;

  login.classList.add("hidden");
  app.classList.remove("hidden");

  newBtn.style.display = role==="manager"?"none":"inline-block";

  showProjects();
}

/* ================== LOGOUT ================== */
function logout(){
  role="";
  password.value="";
  login.classList.remove("hidden");
  app.classList.add("hidden");
}

/* ================== PROJECT LIST ================== */
function showProjects(){
  projectView.classList.add("hidden");

  projectsDiv.innerHTML = projects.map((p,i)=> `
    <div class="box">
      <b>${p.name}</b><br>

      <button onclick="openProject(${i})">Open</button>

      ${role==="admin" ? `
        <button onclick="deleteProject(${i})">Delete</button>
        <button onclick="openSummaryReport(${i})">Summary Report</button>
      ` : ""}
    </div>
  `).join("");
}

/* ================== NEW PROJECT ================== */
function newProject(){
  projects.push({
    name:"Project",
    materials:[],
    materialHistory:[],
    siteExpense:[],
    bills:[],
    attendance:{}
  });
  save();
  showProjects();
}

function deleteProject(i){
  if(confirm("Delete project?")){
    projects.splice(i,1);
    save();
    showProjects();
  }
}

/* ================== OPEN PROJECT ================== */
function openProject(i){
  currentProject=i;
  const p=projects[i];

  projectsDiv.innerHTML="";
  projectView.classList.remove("hidden");

  projectView.innerHTML = `
  <div class="box">

    <input value="${p.name}" onchange="projects[${i}].name=this.value;save()">

    <h3>Materials</h3>

    <input id="matName" placeholder="Material Name">
    <input id="matQty" placeholder="Qty">
    <input id="matCost" placeholder="Cost">
    <input id="matDate" type="date">

    <button onclick="addMaterial(${i})">Add Material</button>
    <button onclick="exportMaterials()">Export Excel</button>
    <button onclick="printMaterials()">Print</button>

    <div id="materials"></div>

    <h3>Attendance</h3>

    <select id="year" onchange="buildMonth(${i})"></select>
    <select id="month" onchange="buildMonth(${i})"></select>

    <input type="date" id="lockDate">

    <button onclick="lockSelectedDate(${i})">Lock Day</button>

    ${role==="admin" ? `
      <button onclick="unlockSelectedDate(${i})">Unlock Day</button>
      <button onclick="unlockMonth(${i})">Unlock Month</button>
    ` : ""}

    <button onclick="lockMonth(${i})">Lock Month</button>
    <button onclick="showSummary()">Summary</button>
    <button onclick="exportAttendance()">Export Excel</button>
    <button onclick="printAttendance()">Print</button>

    <div id="att"></div>
    <div id="summary"></div>

    <br><button onclick="showProjects()">Back</button>

  </div>
  `;

  loadYears();
  loadMonths();
  buildMonth(i);
  renderMaterials(i);
}

/* ================== MATERIAL ================== */
function addMaterial(pi){

  if(!matName.value || !matQty.value || !matCost.value || !matDate.value){
    alert("Fill all fields");
    return;
  }

  const item = {
    name: matName.value,
    qty: matQty.value,
    cost: Number(matCost.value),
    date: matDate.value,
    selected:false
  };

  projects[pi].materials.push(item);

  projects[pi].materialHistory = projects[pi].materialHistory || [];
  projects[pi].materialHistory.push({...item});

  save();
  renderMaterials(pi);

  matName.value="";
  matQty.value="";
  matCost.value="";
  matDate.value="";
}

function renderMaterials(pi){
  const m = projects[pi].materials;

  materials.innerHTML = `
    ${role==="admin" ? `
      <button onclick="enableSelect()">
        ${selectMode ? "Cancel Select" : "Select"}
      </button>
      <button onclick="deleteSelected()">Delete</button>
    ` : ""}

    <table>
      <tr>
        ${selectMode && role==="admin" ? "<th>Select</th>" : ""}
        <th>Name</th>
        <th>Qty</th>
        <th>Cost</th>
        <th>Date</th>
      </tr>

      ${m.map((x,i)=> `
        <tr class="${x.selected ? 'selectedRow' : ''}">
          ${selectMode && role==="admin" ? `
            <td><input type="checkbox"
              ${x.selected ? "checked":""}
              onclick="toggleSelectMaterial(${i})"></td>
          ` : ""}
          <td>${x.name}</td>
          <td>${x.qty}</td>
          <td>${x.cost}</td>
          <td>${x.date}</td>
        </tr>
      `).join("")}
    </table>
  `;
}

function enableSelect(){
  selectMode = !selectMode;
  renderMaterials(currentProject);
}

function toggleSelectMaterial(index){
  if(!selectMode) return;
  const m = projects[currentProject].materials[index];
  m.selected = !m.selected;
  save();
  renderMaterials(currentProject);
}

function deleteSelected(){
  if(!confirm("Delete selected materials?")) return;
  const p = projects[currentProject];
  p.materials = p.materials.filter(m => !m.selected);
  save();
  selectMode = false;
  renderMaterials(currentProject);
}

/* ================== MATERIAL EXPORT ================== */
function exportMaterials(){
  const p=projects[currentProject];
  let csv="Name,Qty,Cost,Date\n";

  p.materials.forEach(m=>{
    csv += `${m.name},${m.qty},${m.cost},${m.date}\n`;
  });

  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv]));
  a.download="Materials.csv";
  a.click();
}

function printMaterials(){
  const win=window.open();
  win.document.write(materials.innerHTML);
  win.print();
}

/* ================== ATTENDANCE ================== */
function loadYears(){
  year.innerHTML="";
  for(let i=today.getFullYear()-2;i<=today.getFullYear()+1;i++){
    year.innerHTML += `<option value="${i}">${i}</option>`;
  }
  year.value = today.getFullYear();
}

function loadMonths(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  month.innerHTML="";
  months.forEach((m,i)=>{
    month.innerHTML += `<option value="${i+1}">${m}</option>`;
  });
  month.value = today.getMonth()+1;
}

function buildMonth(pi){
  const y=year.value;
  const m=String(month.value).padStart(2,"0");
  const key=y+"-"+m;

  const days=new Date(y,month.value,0).getDate();

  const p=projects[pi];
  p.attendance[key]=p.attendance[key]||{ workers:[], locked:false, lockedDays:{} };

  const data=p.attendance[key];

  let html="<table><tr><th>Worker</th>";

  for(let d=1;d<=days;d++){
    html+=`<th>${d}</th>`;
  }

  html+="</tr>";

  data.workers.forEach((w,wi)=>{
    html+=`<tr><td>${w.name}</td>`;

    for(let d=1;d<=days;d++){
      const v=w.days[d]||"";
      html+=`<td onclick="toggle(${pi},'${key}',${wi},${d})">${v}</td>`;
    }

    html+="</tr>";
  });

  html+=`</table>
    <input id="wname" placeholder="Worker">
    <button onclick="addWorker(${pi},'${key}')">Add Worker</button>
  `;

  att.innerHTML=html;
}

function toggle(pi,key,wi,d){
  const data=projects[pi].attendance[key];
  const w=data.workers[wi];

  const c=w.days[d]||"";
  w.days[d]=c===""?"P":c==="P"?"A":c==="A"?"H":"";

  save();
  buildMonth(pi);
}

function addWorker(pi,key){
  projects[pi].attendance[key].workers.push({
    name:wname.value,
    days:{}
  });
  save();
  buildMonth(pi);
}

/* ================== SUMMARY ================== */
function openSummaryReport(i){
  currentProject = i;
  const p = projects[i];

  p.materialHistory = p.materialHistory || [];
  p.siteExpense = p.siteExpense || [];
  p.bills = p.bills || [];

  projectsDiv.innerHTML="";
  projectView.classList.remove("hidden");

  projectView.innerHTML = `
  <div class="box">

    <h2>Material Summary</h2>
    <div id="matSummary"></div>

    <h2>Site Expense</h2>
    <input id="expAmount" placeholder="Amount">
    <input id="expDate" type="date">
    <button onclick="addExpense()">Add</button>
    <div id="expList"></div>

    <h2>Bills</h2>
    <input id="billNo" placeholder="RA Number">
    <input id="billDate" type="date">
    <input id="billAmount" placeholder="Amount">
    <button onclick="addBill()">Add</button>
    <div id="billList"></div>

    <h2>Final Balance</h2>
    <div id="finalTotal"></div>

    <br><button onclick="showProjects()">Back</button>

  </div>
  `;

  renderFullSummary();
}

/* ================== SUMMARY CALC ================== */
function renderFullSummary(){
  const p = projects[currentProject];

  let matTotal=0, expTotal=0, billTotal=0;

  p.materialHistory.forEach(m=> matTotal += Number(m.cost||0));
  p.siteExpense.forEach(e=> expTotal += Number(e.amount||0));
  p.bills.forEach(b=> billTotal += Number(b.amount||0));

  const final = billTotal - (matTotal + expTotal);

  let status = final>0?"PROFIT":final<0?"LOSS":"NO PROFIT NO LOSS";

  document.getElementById("finalTotal").innerHTML = `
    Total Expense = ${matTotal + expTotal}<br>
    Total Bill = ${billTotal}<br><br>
    <b>${status} = ${Math.abs(final)}</b>
  `;
}

/* ================== ADD BILL ================== */
function addBill(){
  const p = projects[currentProject];

  if(!billNo.value || !billDate.value || !billAmount.value){
    alert("Fill all fields");
    return;
  }

  p.bills.push({
    no: billNo.value,
    date: billDate.value,
    amount: Number(billAmount.value)
  });

  save();
  renderFullSummary();

  billNo.value="";
  billDate.value="";
  billAmount.value="";
}

/* ================== ADD EXPENSE ================== */
function addExpense(){
  const p = projects[currentProject];

  if(!expAmount.value || !expDate.value){
    alert("Fill all fields");
    return;
  }

  p.siteExpense.push({
    amount: Number(expAmount.value),
    date: expDate.value
  });

  save();
  renderFullSummary();

  expAmount.value="";
  expDate.value="";
}/* ================= ATTENDANCE ================= */

function loadYears(){
  year.innerHTML="";
  for(let i=today.getFullYear()-2;i<=today.getFullYear()+1;i++){
    year.innerHTML += `<option value="${i}">${i}</option>`;
  }
  year.value = today.getFullYear();
}

function loadMonths(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  month.innerHTML="";
  months.forEach((m,i)=>{
    month.innerHTML += `<option value="${i+1}">${m}</option>`;
  });
  month.value = today.getMonth()+1;
}

function buildMonth(pi){
  const y = year.value;
  const m = String(month.value).padStart(2,"0");
  const key = y + "-" + m;

  const days = new Date(y, month.value, 0).getDate();

  const p = projects[pi];
  p.attendance[key] = p.attendance[key] || {
    workers:[],
    locked:false,
    lockedDays:{}
  };

  const data = p.attendance[key];

  let html = `<table>
  <tr><th>Worker</th>`;

  for(let d=1; d<=days; d++){
    html += `<th>${d}</th>`;
  }

  html += `</tr>`;

  data.workers.forEach((w,wi)=>{
    html += `<tr><td>${w.name}</td>`;

    for(let d=1; d<=days; d++){
      const v = w.days[d] || "";

      let cls = "";
      if(v==="P") cls="present";
      else if(v==="A") cls="absent";
      else if(v==="H") cls="holiday";

      const lock = (data.locked || data.lockedDays[d]) ? "locked" : "";

      html += `<td class="${cls} ${lock}"
        onclick="toggle(${pi},'${key}',${wi},${d})">${v}</td>`;
    }

    html += `</tr>`;
  });

  html += `</table>

  <input id="wname" placeholder="Worker Name">
  <button onclick="addWorker(${pi},'${key}')">Add Worker</button>
  `;

  att.innerHTML = html;
}

/* TOGGLE P A H */
function toggle(pi,key,wi,d){
  const data = projects[pi].attendance[key];

  if(data.locked || data.lockedDays[d]) return;

  const w = data.workers[wi];
  const c = w.days[d] || "";

  w.days[d] = c==="" ? "P" : c==="P" ? "A" : c==="A" ? "H" : "";

  save();
  buildMonth(pi);
}

/* ADD WORKER */
function addWorker(pi,key){
  if(!wname.value) return alert("Enter worker name");

  projects[pi].attendance[key].workers.push({
    name: wname.value,
    days:{}
  });

  save();
  buildMonth(pi);
}

/* LOCK SYSTEM */
function lockMonth(pi){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  projects[pi].attendance[key].locked = true;
  save();
  buildMonth(pi);
}

function unlockMonth(pi){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  projects[pi].attendance[key].locked = false;
  save();
  buildMonth(pi);
}

function lockSelectedDate(pi){
  if(!lockDate.value) return alert("Select date");

  const [y,m,d] = lockDate.value.split("-");
  const key = y+"-"+m;

  projects[pi].attendance[key].lockedDays[parseInt(d)] = true;

  save();
  buildMonth(pi);
}

function unlockSelectedDate(pi){
  if(!lockDate.value) return alert("Select date");

  const [y,m,d] = lockDate.value.split("-");
  const key = y+"-"+m;

  delete projects[pi].attendance[key].lockedDays[parseInt(d)];

  save();
  buildMonth(pi);
}

/* SUMMARY TABLE */
function showSummary(){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  const data = projects[currentProject].attendance[key];

  if(!data) return;

  let html = `<table>
  <tr><th>Worker</th><th>P</th><th>A</th><th>H</th></tr>`;

  data.workers.forEach(w=>{
    let p=0,a=0,h=0;

    Object.values(w.days).forEach(v=>{
      if(v==="P") p++;
      else if(v==="A") a++;
      else if(v==="H") h++;
    });

    html += `<tr>
      <td>${w.name}</td>
      <td>${p}</td>
      <td>${a}</td>
      <td>${h}</td>
    </tr>`;
  });

  html += `</table>`;

  summary.innerHTML = html;
}

/* EXPORT */
function exportAttendance(){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  const data = projects[currentProject].attendance[key];

  if(!data || !data.workers.length) return alert("No data");

  let csv="Worker";
  const days=new Date(year.value,month.value,0).getDate();

  for(let d=1;d<=days;d++) csv+=","+d;
  csv+="\n";

  data.workers.forEach(w=>{
    csv+=w.name;
    for(let d=1;d<=days;d++){
      csv+=","+(w.days[d]||"");
    }
    csv+="\n";
  });

  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv]));
  a.download="Attendance.csv";
  a.click();
}

/* PRINT */
function printAttendance(){
  const win = window.open('', '', 'width=900,height=700');

  win.document.write(`
  <html>
  <head>
  <style>
  table{border-collapse:collapse;width:100%}
  td,th{border:1px solid #000;padding:5px;text-align:center}
  .present{background:#bbf7d0}
  .absent{background:#fecaca}
  .holiday{background:#fde68a}
  </style>
  </head>
  <body>
  <h2>Attendance</h2>
  ${att.innerHTML}
  </body>
  </html>
  `);

  win.document.close();
  win.print();
}function renderFullSummary(){
  const p = projects[currentProject];

  let matTotal=0, expTotal=0, billTotal=0;

  let matHTML = "<table><tr><th>Name</th><th>Qty</th><th>Cost</th></tr>";
  p.materialHistory.forEach(m=>{
    matTotal += Number(m.cost||0);
    matHTML += `<tr><td>${m.name}</td><td>${m.qty}</td><td>${m.cost}</td></tr>`;
  });
  matHTML += `</table><b>Total: ${matTotal}</b>`;
  document.getElementById("matSummary").innerHTML = matHTML;

  let expHTML = "<table><tr><th>Amount</th><th>Date</th></tr>";
  p.siteExpense.forEach(e=>{
    expTotal += Number(e.amount||0);
    expHTML += `<tr><td>${e.amount}</td><td>${e.date}</td></tr>`;
  });
  expHTML += `</table><b>Total: ${expTotal}</b>`;
  document.getElementById("expList").innerHTML = expHTML;

  let billHTML = "<table><tr><th>RA</th><th>Date</th><th>Amount</th></tr>";
  p.bills.forEach(b=>{
    billTotal += Number(b.amount||0);
    billHTML += `<tr><td>${b.no}</td><td>${b.date}</td><td>${b.amount}</td></tr>`;
  });
  billHTML += `</table><b>Total: ${billTotal}</b>`;
  document.getElementById("billList").innerHTML = billHTML;

  const final = billTotal - (matTotal + expTotal);

  let status = final>0 ? "PROFIT" : final<0 ? "LOSS" : "NO PROFIT NO LOSS";

  document.getElementById("finalTotal").innerHTML = `
    Total Expense = ${matTotal + expTotal}<br>
    Total Bill = ${billTotal}<br><br>
    <b>${status} = ${Math.abs(final)}</b>
  `;
}  /* ===== SAFE MATERIAL SEARCH PATCH ===== */

(function(){

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    // पहले original summary चलाओ
    oldRender();

    try{
      const box = document.getElementById("matSummary");
      if(!box) return;

      // 🔍 Search input add (अगर पहले से नहीं है)
      if(!document.getElementById("matSearch")){
        const input = document.createElement("input");
        input.id = "matSearch";
        input.placeholder = "Search Material...";
        input.style.margin = "10px 0";
        input.onkeyup = function(){
          filterMaterialTable();
        };

        box.parentNode.insertBefore(input, box);
      }

    }catch(e){
      console.log("Search input error:", e);
    }
  };

  // 🔍 FILTER FUNCTION
  window.filterMaterialTable = function(){

    const input = document.getElementById("matSearch");
    if(!input) return;

    const filter = input.value.toLowerCase();

    const table = document.querySelector("#matSummary table");
    if(!table) return;

    const rows = table.querySelectorAll("tr");

    rows.forEach((row,i)=>{
      if(i===0) return; // header skip

      const name = row.children[0]?.innerText.toLowerCase() || "";

      if(name.includes(filter)){
        row.style.display = "";
      }else{
        row.style.display = "none";
      }
    });

  };

})();(function(){

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    // पहले original function चलाओ
    oldRender();

    try{
      const table = document.querySelector("#matSummary table");
      if(!table) return;

      const headerRow = table.querySelector("tr");

      // अगर पहले से Date column है तो कुछ मत करो
      if(headerRow.innerHTML.includes("Date")) return;

      // HEADER में Date add
      headerRow.innerHTML += "<th>Date</th>";

      // सभी rows में date add
      const rows = table.querySelectorAll("tr");

      rows.forEach((row,i)=>{
        if(i===0) return; // skip header

        const nameCell = row.children[0];
        if(!nameCell) return;

        const name = nameCell.innerText;

        // materialHistory से match करके date निकालो
        const p = projects[currentProject];

        const item = p.materialHistory.find(m => m.name === name);

        const date = item ? item.date : "";

        const td = document.createElement("td");
        td.innerText = date || "";

        row.appendChild(td);
      });

    }catch(e){
      console.log("Date patch error:", e);
    }
  };

})();let lastData = JSON.stringify(projects);

setInterval(() => {
  const currentData = JSON.stringify(projects);

  if(currentData !== lastData){
    localStorage.setItem("projects", currentData);
    lastData = currentData;

    console.log("Auto Saved...");
  }
}, 2000);(function(){

  let expanded = false;

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender(); // पहले original summary चलाओ

    try{
      const table = document.querySelector("#matSummary table");
      if(!table) return;

      const rows = table.querySelectorAll("tr");

      // header + 5 rows दिखाओ
      rows.forEach((row,i)=>{
        if(i === 0) return; // header
        if(!expanded && i > 5){
          row.style.display = "none";
        }else{
          row.style.display = "";
        }
      });

      // button already है तो दुबारा मत बनाओ
      if(document.getElementById("seeMoreBtn")) return;

      const btn = document.createElement("button");
      btn.id = "seeMoreBtn";
      btn.style.marginTop = "10px";

      btn.innerText = expanded ? "Show Less" : "See More Material";

      btn.onclick = function(){
        expanded = !expanded;
        window.renderFullSummary();
      };

      document.getElementById("matSummary").appendChild(btn);

    }catch(e){
      console.log("See more error:", e);
    }

  };

})();(function(){

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender(); // पहले original summary चलाओ

    try{
      const table = document.querySelector("#matSummary table");
      if(!table) return;

      const rows = Array.from(table.querySelectorAll("tr"));

      if(rows.length <= 1) return;

      const header = rows[0];
      const dataRows = rows.slice(1);

      // reverse order
      dataRows.reverse();

      // clear table
      table.innerHTML = "";

      // header add
      table.appendChild(header);

      // reversed rows add
      dataRows.forEach(r => table.appendChild(r));

    }catch(e){
      console.log("Reverse error:", e);
    }

  };

})();(function(){

  let expanded = false;

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender(); // original चलाओ

    try{
      const table = document.querySelector("#matSummary table");
      if(!table) return;

      const rows = Array.from(table.querySelectorAll("tr"));

      if(rows.length <= 6) return; // 5 से कम हो तो कुछ मत करो

      const header = rows[0];
      const dataRows = rows.slice(1);

      // पहले सब दिखाओ
      dataRows.forEach(r => r.style.display = "");

      if(!expanded){
        // 👉 नीचे से hide करो (top 5 दिखे)
        dataRows.slice(5).forEach(r => r.style.display = "none");
      }

      // button duplicate न बने
      if(document.getElementById("seeMoreBtn2")) return;

      const btn = document.createElement("button");
      btn.id = "seeMoreBtn2";
      btn.style.marginTop = "10px";

      btn.innerText = expanded ? "Show Less" : "See More Material";

      btn.onclick = function(){
        expanded = !expanded;
        window.renderFullSummary();
      };

      document.getElementById("matSummary").appendChild(btn);

    }catch(e){
      console.log("Expand bottom error:", e);
    }

  };

})();(function(){

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender(); // पहले original चलाओ

    try{
      // 🔥 पुराने button remove करो
      const oldBtns = document.querySelectorAll("#seeMoreBtn, #seeMoreMaterialBtn");

      oldBtns.forEach(btn => btn.remove());

    }catch(e){
      console.log("Remove old button error:", e);
    }

  };

})();(function(){

  let expExpanded = false;
  let billExpanded = false;

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender(); // पहले original run

    try{

      /* ================= EXPENSE ================= */
      const expTable = document.querySelector("#expList table");

      if(expTable){
        const rows = Array.from(expTable.querySelectorAll("tr"));

        if(rows.length > 6){

          const dataRows = rows.slice(1);

          dataRows.forEach(r => r.style.display = "");

          if(!expExpanded){
            dataRows.slice(5).forEach(r => r.style.display = "none");
          }

          // remove old button
          const oldBtn = document.getElementById("expSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          const btn = document.createElement("button");
          btn.id = "expSeeMoreBtn";
          btn.style.marginTop = "10px";

          btn.innerText = expExpanded ? "Show Less" : "See More Expense";

          btn.onclick = function(){
            expExpanded = !expExpanded;
            window.renderFullSummary();
          };

          document.getElementById("expList").appendChild(btn);
        }
      }


      /* ================= BILLS ================= */
      const billTable = document.querySelector("#billList table");

      if(billTable){
        const rows = Array.from(billTable.querySelectorAll("tr"));

        if(rows.length > 6){

          const dataRows = rows.slice(1);

          dataRows.forEach(r => r.style.display = "");

          if(!billExpanded){
            dataRows.slice(5).forEach(r => r.style.display = "none");
          }

          // remove old button
          const oldBtn = document.getElementById("billSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          const btn = document.createElement("button");
          btn.id = "billSeeMoreBtn";
          btn.style.marginTop = "10px";

          btn.innerText = billExpanded ? "Show Less" : "See More Bills";

          btn.onclick = function(){
            billExpanded = !billExpanded;
            window.renderFullSummary();
          };

          document.getElementById("billList").appendChild(btn);
        }
      }

    }catch(e){
      console.log("Expense/Bill SeeMore error:", e);
    }

  };

})();(function(){

  let expExpanded = false;
  let billExpanded = false;

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender(); // original run

    try{

      /* ================= EXPENSE ================= */
      const expTable = document.querySelector("#expList table");

      if(expTable){
        let rows = Array.from(expTable.querySelectorAll("tr"));

        if(rows.length > 1){
          const header = rows[0];
          let dataRows = rows.slice(1);

          // 🔥 reverse (latest on top)
          dataRows.reverse();

          expTable.innerHTML = "";
          expTable.appendChild(header);
          dataRows.forEach(r => expTable.appendChild(r));

          // 👉 show only 5
          dataRows.forEach(r => r.style.display = "");
          if(!expExpanded){
            dataRows.slice(5).forEach(r => r.style.display = "none");
          }

          // remove old btn
          const oldBtn = document.getElementById("expSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          if(dataRows.length > 5){
            const btn = document.createElement("button");
            btn.id = "expSeeMoreBtn";
            btn.style.marginTop = "10px";

            btn.innerText = expExpanded ? "Show Less" : "See More Expense";

            btn.onclick = function(){
              expExpanded = !expExpanded;
              window.renderFullSummary();
            };

            document.getElementById("expList").appendChild(btn);
          }
        }
      }


      /* ================= BILLS ================= */
      const billTable = document.querySelector("#billList table");

      if(billTable){
        let rows = Array.from(billTable.querySelectorAll("tr"));

        if(rows.length > 1){
          const header = rows[0];
          let dataRows = rows.slice(1);

          // 🔥 reverse (latest on top)
          dataRows.reverse();

          billTable.innerHTML = "";
          billTable.appendChild(header);
          dataRows.forEach(r => billTable.appendChild(r));

          // 👉 show only 5
          dataRows.forEach(r => r.style.display = "");
          if(!billExpanded){
            dataRows.slice(5).forEach(r => r.style.display = "none");
          }

          // remove old btn
          const oldBtn = document.getElementById("billSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          if(dataRows.length > 5){
            const btn = document.createElement("button");
            btn.id = "billSeeMoreBtn";
            btn.style.marginTop = "10px";

            btn.innerText = billExpanded ? "Show Less" : "See More Bills";

            btn.onclick = function(){
              billExpanded = !billExpanded;
              window.renderFullSummary();
            };

            document.getElementById("billList").appendChild(btn);
          }
        }
      }

    }catch(e){
      console.log("Expense/Bill patch error:", e);
    }

  };

})();(function(){

  let matExpanded = false;

  const oldRenderMat = window.renderMaterials;

  window.renderMaterials = function(pi){

    if(!oldRenderMat) return;

    oldRenderMat(pi); // पहले original चलाओ

    try{
      const table = document.querySelector("#materials table");
      if(!table) return;

      let rows = Array.from(table.querySelectorAll("tr"));

      if(rows.length <= 1) return;

      const header = rows[0];
      let dataRows = rows.slice(1);

      // 🔥 latest ऊपर (reverse)
      dataRows.reverse();

      table.innerHTML = "";
      table.appendChild(header);
      dataRows.forEach(r => table.appendChild(r));

      // 👉 पहले 5 दिखाओ
      dataRows.forEach(r => r.style.display = "");

      if(!matExpanded){
        dataRows.slice(5).forEach(r => r.style.display = "none");
      }

      // पुराना button remove
      const oldBtn = document.getElementById("matSeeMoreBtn");
      if(oldBtn) oldBtn.remove();

      // button add
      if(dataRows.length > 5){
        const btn = document.createElement("button");
        btn.id = "matSeeMoreBtn";
        btn.style.marginTop = "10px";

        btn.innerText = matExpanded ? "Show Less" : "See More Material";

        btn.onclick = function(){
          matExpanded = !matExpanded;
          window.renderMaterials(pi);
        };

        document.getElementById("materials").appendChild(btn);
      }

    }catch(e){
      console.log("Material patch error:", e);
    }

  };

})();(function(){

  /* ---------- BUTTON ADD IN PROJECT LIST ---------- */
  const oldShowProjects = window.showProjects;

  window.showProjects = function(){

    if(!oldShowProjects) return;

    oldShowProjects();

    try{
      // admin के लिए ही दिखे
      if(role !== "admin") return;

      // duplicate button न बने
      if(document.getElementById("multiTotalBtn")) return;

      const btn = document.createElement("button");
      btn.id = "multiTotalBtn";
      btn.innerText = "Multiple Project Total";
      btn.style.margin = "10px";

      btn.onclick = openMultiProjectTotal;

      projectsDiv.prepend(btn);

    }catch(e){
      console.log("Multi btn error:", e);
    }

  };

  /* ---------- OPEN PAGE ---------- */
  window.openMultiProjectTotal = function(){

    projectView.classList.remove("hidden");
    projectsDiv.innerHTML = "";

    let totalExpense = 0;
    let totalBill = 0;

    let html = `
      <div class="box">
      <h2>All Projects Summary</h2>

      <table>
      <tr>
        <th>Project</th>
        <th>Expense</th>
        <th>Bill</th>
        <th>Profit/Loss</th>
      </tr>
    `;

    projects.forEach(p=>{

      let matTotal = 0;
      let expTotal = 0;
      let billTotal = 0;

      (p.materialHistory || []).forEach(m=>{
        matTotal += Number(m.cost || 0);
      });

      (p.siteExpense || []).forEach(e=>{
        expTotal += Number(e.amount || 0);
      });

      (p.bills || []).forEach(b=>{
        billTotal += Number(b.amount || 0);
      });

      const expense = matTotal + expTotal;
      const profit = billTotal - expense;

      totalExpense += expense;
      totalBill += billTotal;

      html += `
        <tr>
          <td>${p.name}</td>
          <td>${expense}</td>
          <td>${billTotal}</td>
          <td style="color:${profit>=0?'green':'red'}">
            ${profit>=0 ? "Profit" : "Loss"} (${Math.abs(profit)})
          </td>
        </tr>
      `;
    });

    const final = totalBill - totalExpense;

    html += `
      </table>

      <br>

      <h3>Total Expense: ${totalExpense}</h3>
      <h3>Total Bill: ${totalBill}</h3>
      <h2 style="color:${final>=0?'green':'red'}">
        Overall ${final>=0 ? "Profit" : "Loss"} = ${Math.abs(final)}
      </h2>

      <br>
      <button onclick="showProjects()">Back</button>
      </div>
    `;

    projectView.innerHTML = html;

  };

})();(function(){

  const oldShowProjects = window.showProjects;

  window.showProjects = function(){

    if(!oldShowProjects) return;

    oldShowProjects();

    try{
      // admin के लिए ही
      if(role !== "admin") return;

      // New Project button ढूंढो
      const newBtnEl = document.querySelector("button[onclick='newProject()']");
      if(!newBtnEl) return;

      // duplicate न बने
      if(document.getElementById("multiTotalBtn")) return;

      // नया button बनाओ
      const btn = document.createElement("button");
      btn.id = "multiTotalBtn";
      btn.innerText = "Multiple Project Total";
      btn.style.marginLeft = "5px";

      btn.onclick = openMultiProjectTotal;

      // 👉 New Project के side में add करो
      newBtnEl.insertAdjacentElement("afterend", btn);

    }catch(e){
      console.log("Button side error:", e);
    }

  };

})();(function(){

  const oldShowProjects = window.showProjects;

  window.showProjects = function(){

    if(!oldShowProjects) return;

    oldShowProjects();

    try{
      if(role !== "admin") return;

      // buttons ढूंढो
      const newBtnEl = document.querySelector("button[onclick='newProject()']");
      const logoutBtn = document.querySelector("button[onclick='logout()']");

      if(!newBtnEl || !logoutBtn) return;

      // duplicate रोकने के लिए
      let btn = document.getElementById("multiTotalBtn");
      if(btn) btn.remove();

      // नया button बनाओ
      btn = document.createElement("button");
      btn.id = "multiTotalBtn";
      btn.innerText = "Multiple Project Total";
      btn.style.margin = "0 5px";

      btn.onclick = openMultiProjectTotal;

      // 👉 logout के पहले insert करो (यानी बीच में आएगा)
      logoutBtn.parentNode.insertBefore(btn, logoutBtn);

    }catch(e){
      console.log("Button middle error:", e);
    }

  };

})();(function(){

  const oldShowProjects = window.showProjects;

  window.showProjects = function(){

    if(!oldShowProjects) return;

    oldShowProjects();

    try{
      // 👉 सिर्फ admin को दिखे
      if(role !== "admin") return;

      // 👉 buttons ढूंढो
      const newBtnEl = document.querySelector("button[onclick='newProject()']");
      const logoutBtn = document.querySelector("button[onclick='logout()']");

      if(!newBtnEl || !logoutBtn) return;

      // 👉 पहले अगर button exist है तो remove करो (duplicate रोकने के लिए)
      let oldBtn = document.getElementById("multiTotalBtn");
      if(oldBtn) oldBtn.remove();

      // 👉 नया button बनाओ
      const btn = document.createElement("button");
      btn.id = "multiTotalBtn";
      btn.innerText = "Multiple Project Total";
      btn.style.margin = "0 5px";

      btn.onclick = function(){
        if(typeof openMultiProjectTotal === "function"){
          openMultiProjectTotal();
        }else{
          alert("Function not found");
        }
      };

      // 👉 logout के पहले insert करो (बीच में आएगा)
      logoutBtn.parentNode.insertBefore(btn, logoutBtn);

    }catch(e){
      console.log("Multi button error:", e);
    }

  };

})();{role==="admin" ? '<button onclick="openMultiProjectTotal()">Multiple Project Total</button>' : ""}window.addEventListener("beforeunload", function (e) {
  e.preventDefault();
  e.returnValue = "";
});

/* 🔥 BACK BUTTON BLOCK */
history.pushState(null, null, location.href);
window.onpopstate = function () {
  history.go(1);
};window.onload = function(){
  const savedRole = localStorage.getItem("role");
  if(savedRole){
    role = savedRole;
    login.classList.add("hidden");
    app.classList.remove("hidden");
    roleLabel.innerText = "Role: " + role;
    newBtn.style.display = role==="manager"?"none":"inline-block";
    showProjects();
  }
};