(function(){
var KEY="students-v1",students=[],editId=null,sortK="roll",sortDir=1,pendingDelete=null;
var $=function(i){return document.getElementById(i)};
function load(){try{var r=localStorage.getItem(KEY);if(r){students=JSON.parse(r)||[];return}}catch(e){}
students=[
{id:1,roll:"101",name:"Aarav Sharma",cls:"10-A",email:"aarav@example.com",phone:"9876543210",marks:88},
{id:2,roll:"102",name:"Meera Iyer",cls:"10-A",email:"meera@example.com",phone:"9123456780",marks:94},
{id:3,roll:"201",name:"Rohan Das",cls:"10-B",email:"rohan@example.com",phone:"",marks:67},
{id:4,roll:"202",name:"Sara Khan",cls:"10-B",email:"",phone:"9988776655",marks:52}]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(students))}catch(e){}}
function grade(m){return m>=90?"A":m>=75?"B":m>=60?"C":m>=45?"D":"F"}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function stats(){var n=students.length;$("sTotal").textContent=n;
$("sAvg").textContent=n?(students.reduce(function(a,s){return a+s.marks},0)/n).toFixed(1):"–";
var top=students.slice().sort(function(a,b){return b.marks-a.marks})[0];
$("sTop").textContent=top?top.name.split(" ")[0]:"–";
var cl=[];students.forEach(function(s){if(cl.indexOf(s.cls)<0)cl.push(s.cls)});
$("sClasses").textContent=cl.length;
var cur=$("clsFilter").value;
$("clsFilter").innerHTML='<option value="">All classes</option>'+cl.sort().map(function(c){return'<option'+(c===cur?" selected":"")+'>'+esc(c)+'</option>'}).join("")}
function render(){stats();
var q=$("q").value.trim().toLowerCase(),c=$("clsFilter").value;
var list=students.filter(function(s){return(!c||s.cls===c)&&(!q||(s.name+" "+s.roll+" "+s.email).toLowerCase().indexOf(q)>=0)});
list.sort(function(a,b){var x=a[sortK],y=b[sortK];if(typeof x==="number")return(x-y)*sortDir;return String(x).localeCompare(String(y),undefined,{numeric:true})*sortDir});
if(!list.length){$("rows").innerHTML='<tr><td colspan="7" class="empty">'+(students.length?"No students match your search.":"No students yet. Add the first one above.")+'</td></tr>';return}
$("rows").innerHTML=list.map(function(s){var g=grade(s.marks);
var del=pendingDelete===s.id?'<button class="sm danger" data-act="yes" data-id="'+s.id+'">Confirm delete</button><button class="sm ghost" data-act="no">Keep</button>':'<button class="sm ghost" data-act="edit" data-id="'+s.id+'">Edit</button><button class="sm ghost" data-act="del" data-id="'+s.id+'">Delete</button>';
return'<tr><td>'+esc(s.roll)+'</td><td>'+esc(s.name)+'</td><td>'+esc(s.cls)+'</td><td>'+esc(s.email||"–")+'<br><small>'+esc(s.phone||"")+'</small></td><td>'+s.marks+'</td><td><span class="grade '+g+'">'+g+'</span></td><td><div class="row-actions">'+del+'</div></td></tr>'}).join("")}
function reset(){editId=null;$("f").reset();$("formTitle").textContent="Add a student";$("saveBtn").textContent="Add student";$("cancelBtn").hidden=true;$("msg").textContent=""}
$("f").addEventListener("submit",function(e){e.preventDefault();
var d={roll:$("roll").value.trim(),name:$("name").value.trim(),cls:$("cls").value.trim(),email:$("email").value.trim(),phone:$("phone").value.trim(),marks:Number($("marks").value)};
if(!d.roll||!d.name||!d.cls||isNaN(d.marks)||d.marks<0||d.marks>100){$("msg").textContent="Fill in roll number, name, class and marks between 0 and 100.";return}
if(d.phone&&!/^[0-9+\-\s]{7,15}$/.test(d.phone)){$("msg").textContent="Enter a phone number with 7 to 15 digits.";return}
if(students.some(function(s){return s.roll===d.roll&&s.id!==editId})){$("msg").textContent="Roll number "+d.roll+" is already taken. Use a different one.";return}
if(editId){students=students.map(function(s){return s.id===editId?Object.assign({id:editId},d):s})}
else{students.push(Object.assign({id:Date.now()},d))}
save();reset();render()});
$("cancelBtn").addEventListener("click",reset);
$("rows").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var id=Number(b.dataset.id),a=b.dataset.act;
if(a==="edit"){var s=students.filter(function(x){return x.id===id})[0];editId=id;
$("roll").value=s.roll;$("name").value=s.name;$("cls").value=s.cls;$("email").value=s.email;$("phone").value=s.phone;$("marks").value=s.marks;
$("formTitle").textContent="Edit student";$("saveBtn").textContent="Save changes";$("cancelBtn").hidden=false;$("f").scrollIntoView({behavior:"smooth"});$("name").focus()}
else if(a==="del"){pendingDelete=id;render()}
else if(a==="no"){pendingDelete=null;render()}
else if(a==="yes"){students=students.filter(function(x){return x.id!==id});pendingDelete=null;save();if(editId===id)reset();render()}});
document.querySelector("thead").addEventListener("click",function(e){var k=e.target.dataset.k;if(!k)return;
if(sortK===k)sortDir=-sortDir;else{sortK=k;sortDir=1}render()});
$("q").addEventListener("input",render);$("clsFilter").addEventListener("change",render);
load();render();
})();
