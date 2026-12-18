const SUPABASE_URL = 'https://rhiuahsjkcywfvypcxph.supabase.co';
const SUPABASE_KEY = 'sb_publishable_D6vTUVEHfLe0EKKQePU6hw_sNOHnPxh';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
console.log('GPS Taran Payeen: Supabase client initialized');const KEY='gps_taran_payeen_v1';
const classes=['Nursery','KG','1','2','3','4','5'];
const subjects=['English','Urdu','Pashto','Mathematics','General Science','Islamiyat','Social Studies','Drawing','Quran Studies'];
const blank=()=>({students:[],attendance:{},exams:[{id:'sem1',name:'Spring Semester',max:50},{id:'sem2',name:'Fall Semester',max:50}],marks:{},staff:[],parentCodes:{}});
let db=load(),page='dashboard',installPrompt=null;
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');const defaults=blank();let exams=Array.isArray(saved.exams)?saved.exams:defaults.exams;exams=exams.filter(e=>e.id!=='annual'&&!/annual/i.test(e.name||''));const spring=exams.find(e=>e.id==='sem1');const fall=exams.find(e=>e.id==='sem2');if(spring)spring.name='Spring Semester';else exams.unshift(defaults.exams[0]);if(fall)fall.name='Fall Semester';else exams.push(defaults.exams[1]);return {...defaults,...saved,exams}}catch{return blank()}}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){let t=document.querySelector('#toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function title(t,sub=''){return `<div class="page-title"><div><h2>${t}</h2><div class="muted small">${sub}</div></div></div>`}
function stat(label,value,detail){return `<div class="card stat"><small>${label}</small><strong>${value}</strong><small>${detail||''}</small></div>`}
function table(headers,rows){return `<div class="table-wrap"><table><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${headers.length}" class="empty">No records yet.</td></tr>`}</tbody></table></div>`}
function render(){
document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
let el=document.querySelector('#main');
const total=db.students.length,boys=db.students.filter(s=>s.gender==='Boy').length,girls=total-boys;
if(page==='dashboard')el.innerHTML=title('School Dashboard','Overview · Academic Session 2026–27')+`<div class="cards">${stat('Total students',total,'Registered learners')}${stat('Boys',boys,'Student records')}${stat('Girls',girls,'Student records')}${stat('Staff',db.staff.length,'Teachers / staff')}</div><section class="panel" style="margin-top:14px"><div class="page-title"><div><h3>Class-wise daily attendance</h3><div class="muted small">Present and absent students, separately for boys and girls</div></div><div class="field"><label for="dashAttDate">Attendance date</label><input type="date" id="dashAttDate" value="${localDate()}" onchange="renderDashboardAttendance()"></div></div><div id="dashboardAttendance"></div></section><div class="grid2" style="margin-top:14px"><section class="panel"><h3>Quick actions</h3><div class="actions"><button class="primary" onclick="openStudent()">+ Add student</button><button class="ghost" onclick="go('attendance')">Take attendance</button><button class="ghost" onclick="go('exams')">Enter exam marks</button><button class="ghost" onclick="go('backup')">Backup data</button></div></section><section class="panel"><h3>School information</h3><p><b>GPS Taran Payeen</b><br>EMIS: 13948<br>District: Dir Lower<br>Classes: Nursery to 5<br>Examinations: Spring Semester and Fall Semester only</p></section></div><div class="notice" style="margin-top:16px"><b>Important:</b> This starter version stores records in this browser on this device. Export backups regularly. For secure multi-device teacher and parent access, connect a hosted database and authentication before entering real student data.</div>`;renderDashboardAttendance();
if(page==='students')el.innerHTML=title('Student Management','Admission register · Nursery to Grade 5 · Edit student details anytime')+`<div class="actions no-print" style="margin-bottom:12px"><button class="primary" onclick="openStudent()">+ Register student</button><button class="ghost" onclick="exportCSV()">Export CSV</button></div>`+table(['Roll No.','Admission No.','Student name','Father / Guardian','Date of birth','Class','Action'],db.students.map((s,i)=>`<tr><td>${esc(s.roll||'—')}</td><td>${esc(s.admissionNo||'—')}</td><td>${esc(s.name)}</td><td>${esc(s.father)}</td><td>${esc(s.dob||'—')}</td><td>${esc(s.cls)}</td><td><button class="ghost" onclick="openStudent(${i})">Edit</button> <button class="danger" onclick="removeStudent(${i})">Delete</button></td></tr>`).join(''));
if(page==='attendance')el.innerHTML=title('Daily Attendance','Mark present or absent by class and date')+`<div class="panel"><div class="formgrid"><div class="field"><label>Date</label><input type="date" id="attDate" value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label>Class</label><select id="attClass">${classes.map(c=>`<option>${c}</option>`).join('')}</select></div></div><button class="primary" onclick="loadAttendance()">Load class</button></div><div id="attendanceList" style="margin-top:14px"></div>`;
if(page==='exams')el.innerHTML=title('Examinations & Marks','Create assessment terms and enter subject-wise marks')+`<div class="panel"><h3>Assessment terms</h3><div class="actions">${db.exams.map(e=>`<span class="tag">${esc(e.name)} · default max ${e.max}</span>`).join(' ')}</div><button class="ghost" style="margin-top:12px" onclick="addExam()">+ Add exam</button><p class="muted small">Each subject can have its own maximum marks. Enter maximum marks yourself; they are not fixed.</p></div><div class="panel" style="margin-top:14px"><div class="formgrid"><div class="field"><label>Exam</label><select id="markExam">${db.exams.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></div><div class="field"><label>Class</label><select id="markClass">${classes.map(c=>`<option>${c}</option>`).join('')}</select></div><div class="field"><label>Subject</label><select id="markSubject">${subjects.map(s=>`<option>${s}</option>`).join('')}</select></div><div class="field"><label>Maximum marks</label><input type="number" id="maxMarks" min="1" value="50"></div></div><button class="primary" onclick="loadMarks()">Load mark sheet</button></div><div id="marksList" style="margin-top:14px"></div>`;
if(page==='results')el.innerHTML=title('Results & DMC','Calculated percentage and printable student report')+`<div class="panel"><div class="formgrid"><div class="field"><label>Exam</label><select id="resultExam">${db.exams.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></div><div class="field"><label>Class</label><select id="resultClass">${classes.map(c=>`<option>${c}</option>`).join('')}</select></div></div><button class="primary" onclick="showResults()">Generate results</button></div><div id="resultList" style="margin-top:14px"></div>`;
if(page==='staff')el.innerHTML=title('Staff Management','School staff register')+`<div class="actions" style="margin-bottom:12px"><button class="primary" onclick="openStaff()">+ Add staff member</button></div>`+table(['Name','Designation','Phone','Action'],db.staff.map((s,i)=>`<tr><td>${esc(s.name)}</td><td>${esc(s.role)}</td><td>${esc(s.phone)}</td><td><button class="danger" onclick="db.staff.splice(${i},1);save();render()">Delete</button></td></tr>`).join(''));
if(page==='parents')el.innerHTML=title('Parent access','Local prototype for parent-facing progress view')+`<div class="notice">Parent access codes below are identifiers only in this offline starter. They are not secure login credentials. Do not publish student data until individual accounts and server-side access rules are configured.</div>`+table(['Student','Class','Parent code','Information available in this prototype'],db.students.map(s=>`<tr><td>${esc(s.name)}</td><td>${esc(s.cls)}</td><td>${esc(s.code||'—')}</td><td>Attendance and saved marks on this device</td></tr>`).join(''));
if(page==='backup')el.innerHTML=title('Backup & Settings','Protect and move your school records')+`<div class="panel"><h3>Data backup</h3><p class="muted">Download a complete JSON backup. Keep it in a safe place. Import it on this browser to restore records.</p><div class="actions"><button class="primary" onclick="backup()">Download backup</button><label class="button ghost">Import backup<input type="file" accept="application/json" hidden onchange="restore(event)"></label><button class="ghost" onclick="window.print()">Print current page</button></div></div><div class="panel" style="margin-top:14px"><h3>School configuration</h3><p>GPS Taran Payeen · EMIS 13948 · Dir Lower<br>Session 2026–27<br>Examinations: Spring Semester and Fall Semester only<br>Subjects include Drawing and Quran Studies<br>Grading: percentage-based<br>DMC language: English + Urdu (bilingual template to be added in next phase)</p></div><div class="notice" style="margin-top:14px"><b>Hosting note:</b> Free static hosting can publish the app, but it does not synchronize records between devices. A secure cloud database/authentication service is needed for staff and parents to use the same live data. Offline changes need a sync layer.</div>`;
}

function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function renderDashboardAttendance(){
 const target=document.querySelector('#dashboardAttendance');if(!target)return;
 const date=document.querySelector('#dashAttDate')?.value||localDate();
 const day=db.attendance[date]||{};
 const cell=(list,status)=>list.filter(s=>(day[s.roll||s.name]||'')===status).length;
 const rows=classes.map(cl=>{
  const students=db.students.filter(s=>s.cls===cl),boysIn=students.filter(s=>s.gender==='Boy'),girlsIn=students.filter(s=>s.gender==='Girl');
  const marked=students.filter(s=>['Present','Absent'].includes(day[s.roll||s.name]||''));
  const bP=cell(boysIn,'Present'),bA=cell(boysIn,'Absent'),gP=cell(girlsIn,'Present'),gA=cell(girlsIn,'Absent');
  return `<tr><td><b>${esc(cl)}</b></td><td>${boysIn.length}</td><td>${bP}</td><td>${bA}</td><td>${girlsIn.length}</td><td>${gP}</td><td>${gA}</td><td>${students.length}</td><td>${bP+gP}</td><td>${bA+gA}</td><td>${students.length-marked.length}</td></tr>`;
 }).join('');
 target.innerHTML=`<div class="table-wrap"><table><thead><tr><th rowspan="2">Class</th><th colspan="3">Boys</th><th colspan="3">Girls</th><th colspan="4">Whole class</th></tr><tr><th>Total</th><th>Present</th><th>Absent</th><th>Total</th><th>Present</th><th>Absent</th><th>Total</th><th>Present</th><th>Absent</th><th>Not marked</th></tr></thead><tbody>${rows}</tbody></table></div><p class="muted small">“Not marked” means attendance has not yet been saved for that student on this date. It is not counted as absent.</p><div class="actions no-print"><button class="ghost" onclick="go('attendance')">Take / update attendance</button></div>`;
}

function go(p){page=p;render()}
document.querySelector('#nav').addEventListener('click',e=>{let b=e.target.closest('[data-page]');if(b)go(b.dataset.page)});
function modal(html,fn){document.querySelector('#modalBody').innerHTML=html;let d=document.querySelector('#modal');d.showModal();document.querySelector('#modalSave').onclick=e=>{e.preventDefault();if(fn())d.close()}}
function field(label,id,placeholder='',type='text'){return `<div class="field"><label>${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}"></div>`}
function openStudent(index=null){
 const editing=index!==null, old=editing?db.students[index]:{};
 modal(`<h2>${editing?'Edit student details':'Register student'}</h2><div class="formgrid">${field('Student name','sName')}${field('Father / guardian name','sFather')}${field('Roll number','sRoll')}${field('Admission number','sAdmission')}${field('Date of birth','sDob','','date')}${field('Admission date','sAdmissionDate','','date')}${field('Parent / guardian name','sParent')}${field('Parent contact number','sPhone','03XXXXXXXXX')}${field('Parent access code','sCode','Unique code')}${field('Address','sAddress')}</div><div class="formgrid"><div class="field"><label>Class</label><select id="sClass">${classes.map(c=>`<option ${old.cls===c?'selected':''}>${c}</option>`).join('')}</select></div><div class="field"><label>Gender</label><select id="sGender"><option ${old.gender==='Boy'?'selected':''}>Boy</option><option ${old.gender==='Girl'?'selected':''}>Girl</option></select></div></div>`,()=>{
 let name=document.querySelector('#sName').value.trim(),admissionNo=document.querySelector('#sAdmission').value.trim();
 if(!name){toast('Enter student name');return false}
 if(admissionNo&&db.students.some((x,i)=>i!==index&&(x.admissionNo||'').toLowerCase()===admissionNo.toLowerCase())){toast('Admission number already exists');return false}
 const updated={...(old||{}),id:old.id||('stu-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),name,father:document.querySelector('#sFather').value,roll:document.querySelector('#sRoll').value.trim(),admissionNo,dob:document.querySelector('#sDob').value,admissionDate:document.querySelector('#sAdmissionDate').value,parentName:document.querySelector('#sParent').value,parentPhone:document.querySelector('#sPhone').value,code:document.querySelector('#sCode').value.trim(),address:document.querySelector('#sAddress').value,cls:document.querySelector('#sClass').value,gender:document.querySelector('#sGender').value};
 if(editing){const oldKey=old.roll||old.name,newKey=updated.roll||updated.name;if(oldKey!==newKey){Object.values(db.attendance||{}).forEach(day=>{if(Object.prototype.hasOwnProperty.call(day,oldKey)){day[newKey]=day[oldKey];delete day[oldKey]}});Object.keys(db.marks||{}).forEach(k=>{const parts=k.split('|');if(parts.length>=3&&parts[1]===oldKey){const nk=[parts[0],newKey,...parts.slice(2)].join('|');db.marks[nk]=db.marks[k];delete db.marks[k]}})}db.students[index]=updated;toast('Student details updated')}else{db.students.push(updated);toast('Student registered')}
 save();render();return true
 });
 const vals={sName:old.name,sFather:old.father,sRoll:old.roll,sAdmission:old.admissionNo,sDob:old.dob,sAdmissionDate:old.admissionDate,sParent:old.parentName,sPhone:old.parentPhone,sCode:old.code,sAddress:old.address};
 Object.entries(vals).forEach(([id,v])=>{let el=document.getElementById(id);if(el)el.value=v||''});
}
function removeStudent(i){if(confirm('Delete this student record?')){db.students.splice(i,1);save();render()}}
function loadAttendance(){let date=document.querySelector('#attDate').value,cl=document.querySelector('#attClass').value,list=db.students.filter(s=>s.cls===cl),saved=db.attendance[date]||{};document.querySelector('#attendanceList').innerHTML=`<section class="panel"><h3>${esc(cl)} · ${esc(date)}</h3>${list.length?list.map((s,i)=>`<div style="display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #edf0f4"><span>${esc(s.name)}</span><select id="a${i}" data-roll="${esc(s.roll||s.name)}"><option ${saved[s.roll||s.name]!=='Absent'?'selected':''}>Present</option><option ${saved[s.roll||s.name]==='Absent'?'selected':''}>Absent</option></select></div>`).join(''):'<p class="empty">No students in this class.</p>'}<button class="primary" style="margin-top:12px" onclick="saveAttendance()">Save attendance</button></section>`}
function saveAttendance(){let date=document.querySelector('#attDate').value;db.attendance[date]={};document.querySelectorAll('#attendanceList select[data-roll]').forEach(x=>db.attendance[date][x.dataset.roll]=x.value);save();toast('Attendance saved on this device')}
function addExam(){modal(`<h2>Add assessment</h2>${field('Exam name','eName','e.g. Monthly Test')}${field('Default maximum marks','eMax','50','number')}`,()=>{let n=document.querySelector('#eName').value.trim(),m=+document.querySelector('#eMax').value;if(!n||m<1){toast('Enter a name and valid maximum marks');return false}db.exams.push({id:'e'+Date.now(),name:n,max:m});save();render();return true})}
function loadMarks(){let ex=document.querySelector('#markExam').value,cl=document.querySelector('#markClass').value,sub=document.querySelector('#markSubject').value,max=+document.querySelector('#maxMarks').value;if(max<1){toast('Maximum marks must be greater than zero');return}let list=db.students.filter(s=>s.cls===cl);document.querySelector('#marksList').innerHTML=`<section class="panel"><h3>${esc(cl)} · ${esc(sub)} · Maximum ${max}</h3>${list.length?`<div class="table-wrap"><table><thead><tr><th>Student</th><th>Marks obtained / ${max}</th></tr></thead><tbody>${list.map((s,i)=>{let key=[ex,s.roll||s.name,sub].join('|');return `<tr><td>${esc(s.name)}</td><td><input style="width:110px;padding:8px;border:1px solid #ccd6e1;border-radius:7px" type="number" min="0" max="${max}" id="m${i}" value="${db.marks[key]?.obtained??''}" data-key="${esc(key)}" data-max="${max}"></td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">No students in this class.</p>'}<button class="primary" style="margin-top:12px" onclick="saveMarks()">Save marks</button></section>`}
function saveMarks(){let valid=true;document.querySelectorAll('#marksList input[data-key]').forEach(x=>{let v=x.value===''?null:+x.value;if(v!==null&&(v<0||v>+x.dataset.max))valid=false;else if(v!==null)db.marks[x.dataset.key]={obtained:v,max:+x.dataset.max}});if(!valid){toast('Marks must be within the maximum');return}save();toast('Marks saved')}
function showResults(){let ex=document.querySelector('#resultExam').value,cl=document.querySelector('#resultClass').value,students=db.students.filter(s=>s.cls===cl);let rows=students.map(s=>{let found=Object.entries(db.marks).filter(([k])=>k.startsWith(ex+'|'+(s.roll||s.name)+'|'));let got=found.reduce((a,[,v])=>a+v.obtained,0),max=found.reduce((a,[,v])=>a+v.max,0),pct=max?got/max*100:0;return {s,got,max,pct,found}});document.querySelector('#resultList').innerHTML=`<div class="actions no-print" style="margin-bottom:10px"><button class="ghost" onclick="window.print()">Print results</button></div>${table(['Student','Subjects entered','Obtained','Total','Percentage','Grade'],rows.map(r=>`<tr><td>${esc(r.s.name)}</td><td>${r.found.length}</td><td>${r.got}</td><td>${r.max}</td><td>${r.max?r.pct.toFixed(1)+'%':'—'}</td><td>${r.max?(r.pct>=80?'A':r.pct>=70?'B':r.pct>=60?'C':r.pct>=50?'D':'Needs improvement'):'—'}</td></tr>`).join(''))}<p class="muted small">Only subjects with saved marks are included. Configure your official grading policy before issuing results.</p>`}
function openStaff(){modal(`<h2>Add staff member</h2>${field('Name','tName')}${field('Designation','tRole','Teacher / Head Teacher')}${field('Phone','tPhone')}`,()=>{let name=document.querySelector('#tName').value.trim();if(!name)return false;db.staff.push({name,role:document.querySelector('#tRole').value,phone:document.querySelector('#tPhone').value});save();render();return true})}
function backup(){let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='GPS-Taran-Payeen-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(a.href)}
function restore(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result);if(!x.students||!x.marks)throw 0;db={...blank(),...x};save();render();toast('Backup restored')}catch{toast('Invalid backup file')}};r.readAsText(f)}
function exportCSV(){let csv=['Roll Number,Admission Number,Name,Father,Date of Birth,Admission Date,Parent Name,Parent Phone,Class,Gender',...db.students.map(s=>[s.roll,s.admissionNo,s.name,s.father,s.dob,s.admissionDate,s.parentName,s.parentPhone,s.cls,s.gender].map(x=>'"'+String(x||'').replaceAll('"','""')+'"').join(','))].join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='GPS-Taran-Payeen-students.csv';a.click();URL.revokeObjectURL(a.href)}
function renderPasswordReset(message=''){
 document.querySelector('#nav').style.display='none';
 document.querySelector('.side-note').style.display='none';
 document.querySelector('#main').innerHTML=`
 <section class="panel" style="max-width:430px;margin:45px auto;padding:25px">
 <h2>Set New Password</h2>
 <p>Enter your new password below.</p>
 <form onsubmit="updatePassword(event)">
 <div class="field"><label>New Password</label>
 <input id="newPassword" type="password" minlength="8" required></div>
 <div class="field"><label>Confirm Password</label>
 <input id="confirmPassword" type="password" minlength="8" required></div>
 <p style="color:#b42318">${esc(message)}</p>
 <button class="primary" type="submit">Update Password</button>
 </form>
 </section>`;
}

async function updatePassword(event){
 event.preventDefault();
 const password=document.querySelector('#newPassword').value;
 const confirm=document.querySelector('#confirmPassword').value;
 if(password!==confirm){
  renderPasswordReset('Passwords do not match.');
  return;
 }
 const {error}=await sb.auth.updateUser({password});
 if(error){
  renderPasswordReset(error.message);
  return;
 }
 await sb.auth.signOut();
 renderLogin('Password updated. Please sign in with your new password.');
}function renderLogin(message=''){
 document.querySelector('#nav').style.display='none';
 document.querySelector('.side-note').style.display='none';
 document.querySelector('#userLabel').textContent='Secure login';
 document.querySelector('#roleLabel').textContent='GPS Taran Payeen';
 document.querySelector('#main').innerHTML=`
 <section class="panel" style="max-width:430px;margin:45px auto;padding:25px">
 <h2>School Portal Login</h2>
 <p class="muted">Sign in with your authorized school account.</p>
 <form onsubmit="login(event)">
 <div class="field"><label>Email address</label>
 <input id="loginEmail" type="email" required autocomplete="username"></div>
 <div class="field"><label>Password</label>
 <input id="loginPassword" type="password" required autocomplete="current-password"></div>
 <p id="loginError" style="color:#b42318">${esc(message)}</p>
 <button class="primary" type="submit" style="width:100%">Sign in</button>
 </form>
 </section>`;
}

async function login(event){
 event.preventDefault();
 const email=document.querySelector('#loginEmail').value.trim();
 const password=document.querySelector('#loginPassword').value;
 const button=document.querySelector('#main button[type="submit"]');
 button.disabled=true;
 button.textContent='Signing in...';
 const {data,error}=await sb.auth.signInWithPassword({email,password});
 if(error){
  renderLogin('Login failed: '+error.message);
  return;
 }
 await openPortal(data.user);
}

async function openPortal(user){
 const {data:role,error}=await sb.from('user_roles')
  .select('role').eq('user_id',user.id).maybeSingle();

 if(error||!role||role.role!=='head_teacher'){
  await sb.auth.signOut();
  renderLogin('This account is not authorized for Head Teacher access.');
  return;
 }

 document.querySelector('#nav').style.display='';
 document.querySelector('.side-note').style.display='';
 document.querySelector('#userLabel').textContent=user.email||'Head Teacher';
 document.querySelector('#roleLabel').textContent='Head Teacher';

 let logout=document.querySelector('#logoutBtn');
 if(!logout){
  logout=document.createElement('button');
  logout.id='logoutBtn';
  logout.className='ghost';
  logout.textContent='Sign out';
  logout.onclick=async()=>{
   await sb.auth.signOut();
   renderLogin('You have signed out.');
  };
  document.querySelector('.head-actions').appendChild(logout);
 }
 status();
 render();
}

async function initAuth(){
 const {data,error}=await sb.auth.getSession();

 if(error){
  renderLogin(error.message);
  return;
 }

 const session=data.session;

 if(session && window.location.hash.includes('type=recovery')){
  renderPasswordReset();
  return;
 }

 if(!session){
  renderLogin();
  return;
 }

 await openPortal(session.user);
}
 const {data,error}=await sb.auth.getSession();
 if(error||!data.session){
  renderLogin();
  return;
 }
 await openPortal(data.session.user);
}
function status(){let online=navigator.onLine;document.querySelector('#connection').textContent=online?'Online · local data':'Offline · local data';document.querySelector('#connection').style.background=online?'#e5f5ec':'#fff1db';document.querySelector('#connection').style.color=online?'#17633c':'#805317'}

document.querySelector('#installBtn').onclick=async()=>{if(installPrompt){installPrompt.prompt();installPrompt=null}};
window.addEventListener('online',status);
window.addEventListener('offline',status);
initAuth();
