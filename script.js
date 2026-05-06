let currentOtp = "";
let currentUser = JSON.parse(localStorage.getItem("fw_currentUser") || "null");

function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if(id==="findWorkerPage") renderWorkers();
  if(id==="needJobPage") renderMyPosts();
}

function getUsers(){return JSON.parse(localStorage.getItem("fw_users") || "[]")}
function saveUsers(users){localStorage.setItem("fw_users", JSON.stringify(users))}
function getWorkers(){return JSON.parse(localStorage.getItem("fw_workers") || "[]")}
function saveWorkers(workers){localStorage.setItem("fw_workers", JSON.stringify(workers))}
function getHistory(){return JSON.parse(localStorage.getItem("fw_history") || "[]")}
function saveHistory(history){localStorage.setItem("fw_history", JSON.stringify(history))}

function sendOtp(){
  const name = document.getElementById("signupName").value.trim();
  const pass = document.getElementById("signupPassword").value.trim();
  const mobile = document.getElementById("signupMobile").value.trim();
  if(!name || !pass || !mobile){ alert("Please fill all signup fields"); return; }
  currentOtp = String(Math.floor(100000 + Math.random()*900000));
  document.getElementById("demoOtp").innerText = currentOtp;
  document.getElementById("otpBox").classList.remove("hidden");
  alert("Demo OTP generated: " + currentOtp);
}

function registerUser(){
  const otp = document.getElementById("otpInput").value.trim();
  if(otp !== currentOtp){ alert("Wrong OTP"); return; }

  const countryCode = document.getElementById("countryCode").value;
  const mobile = document.getElementById("signupMobile").value.trim();
  const users = getUsers();

  if(users.some(u=>u.mobile===mobile)){ alert("Mobile already registered"); return; }

  const user = {
    language: document.getElementById("signupLang").value,
    name: document.getElementById("signupName").value.trim(),
    password: document.getElementById("signupPassword").value.trim(),
    countryCode,
    mobile,
    createdAt: new Date().toLocaleString()
  };
  users.push(user);
  saveUsers(users);
  alert("Register Success ✅");
  showPage("loginPage");
}

function loginUser(){
  const mobile = document.getElementById("loginMobile").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  const user = getUsers().find(u=>u.mobile===mobile && u.password===password);
  if(!user){ alert("Wrong mobile number or password"); return; }
  currentUser = user;
  localStorage.setItem("fw_currentUser", JSON.stringify(user));
  document.getElementById("welcomeUser").innerText = "Welcome, " + user.name;
  showPage("dashboardPage");
}

function resetPassword(){
  const mobile = document.getElementById("forgotMobile").value.trim();
  const newPass = document.getElementById("newPassword").value.trim();
  if(!mobile || !newPass){ alert("Fill mobile and new password"); return; }

  const users = getUsers();
  const user = users.find(u=>u.mobile===mobile);
  if(!user){ alert("Mobile number not found"); return; }
  user.password = newPass;
  saveUsers(users);
  alert("Password reset success ✅");
  showPage("loginPage");
}

function logout(){
  currentUser=null;
  localStorage.removeItem("fw_currentUser");
  showPage("welcomePage");
}

function addWorkerPost(){
  if(!currentUser){ alert("Please login first"); showPage("loginPage"); return; }

  const file = document.getElementById("workerPhoto").files[0];
  const post = {
    id: Date.now(),
    ownerMobile: currentUser.mobile,
    name: document.getElementById("workerName").value.trim(),
    skill: document.getElementById("workerSkill").value,
    country: document.getElementById("workerCountry").value.trim(),
    state: document.getElementById("workerState").value.trim(),
    city: document.getElementById("workerCity").value.trim(),
    village: document.getElementById("workerVillage").value.trim(),
    area: document.getElementById("workerArea").value.trim(),
    exp: document.getElementById("workerExp").value.trim(),
    payment: document.getElementById("workerPayment").value.trim(),
    photo: "",
    date: new Date().toLocaleString()
  };

  if(!post.name || !post.skill || !post.country || !post.state || !post.city || !post.area || !post.exp){
    alert("Please fill all required worker information");
    return;
  }

  function savePost(){
    const workers = getWorkers();
    workers.unshift(post);
    saveWorkers(workers);
    alert("Worker post added ✅");
    renderMyPosts();
  }

  if(file){
    const reader = new FileReader();
    reader.onload = e => { post.photo = e.target.result; savePost(); };
    reader.readAsDataURL(file);
  }else{
    savePost();
  }
}

function renderWorkers(list){
  const workers = list || getWorkers();
  const box = document.getElementById("workersList");
  if(!workers.length){
    box.innerHTML = "<div class='card'><h3>No workers found</h3><p>Add demo workers or create worker post.</p></div>";
    return;
  }
  box.innerHTML = workers.map(workerCard).join("");
}

function workerCard(w, mine=false){
  const img = w.photo ? `<img src="${w.photo}" alt="work photo">` : `<div class="placeholder">No Photo</div>`;
  return `<div class="workerCard">
    ${img}
    <h3>${w.name}</h3>
    <span class="badge">${w.skill}</span>
    <p><b>Location:</b> ${w.area}, ${w.city}, ${w.state}, ${w.country} ${w.village ? "- " + w.village : ""}</p>
    <p><b>Experience:</b> ${w.exp} years</p>
    <p><b>Payment:</b> ${w.payment || "Optional / Contact worker"}</p>
    <p><b>Posted:</b> ${w.date || ""}</p>
    ${mine ? `<button class="primary" onclick="deletePost(${w.id})">Delete Post</button>` : `<button onclick="chooseWorker('${w.name}','${w.skill}')">Choose Worker</button>`}
  </div>`;
}

function searchWorkers(){
  const skill = document.getElementById("searchSkill").value.toLowerCase();
  const country = document.getElementById("searchCountry").value.toLowerCase();
  const state = document.getElementById("searchState").value.toLowerCase();
  const city = document.getElementById("searchCity").value.toLowerCase();
  const village = document.getElementById("searchVillage").value.toLowerCase();
  const area = document.getElementById("searchArea").value.toLowerCase();

  const workers = getWorkers().filter(w =>
    (!skill || w.skill.toLowerCase().includes(skill)) &&
    (!country || w.country.toLowerCase().includes(country)) &&
    (!state || w.state.toLowerCase().includes(state)) &&
    (!city || w.city.toLowerCase().includes(city)) &&
    (!village || (w.village || "").toLowerCase().includes(village)) &&
    (!area || w.area.toLowerCase().includes(area))
  );

  const history = getHistory();
  history.unshift({
    user: currentUser ? currentUser.mobile : "guest",
    skill: document.getElementById("searchSkill").value || "All",
    location: `${area || "Any area"}, ${city || "Any city"}, ${state || "Any state"}`,
    date: new Date().toLocaleString()
  });
  saveHistory(history);

  renderWorkers(workers);
}

function chooseWorker(name, skill){
  alert("You selected " + name + " for " + skill);
}

function renderMyPosts(){
  if(!currentUser){ showPage("loginPage"); return; }
  const my = getWorkers().filter(w=>w.ownerMobile===currentUser.mobile);
  document.getElementById("myPosts").innerHTML = my.length ? my.map(w=>workerCard(w,true)).join("") : "<div class='card'>No posts yet.</div>";
}

function deletePost(id){
  if(!confirm("Delete this post?")) return;
  const workers = getWorkers().filter(w=>w.id!==id);
  saveWorkers(workers);
  renderMyPosts();
}

function openProfile(){
  if(!currentUser){ showPage("loginPage"); return; }
  document.getElementById("profileInfo").innerHTML = `
    <p><b>Name:</b> ${currentUser.name}</p>
    <p><b>Mobile:</b> ${currentUser.countryCode} ${currentUser.mobile}</p>
    <p><b>Language:</b> ${currentUser.language}</p>
    <p><b>Joined:</b> ${currentUser.createdAt}</p>
  `;
  const history = getHistory().filter(h=>h.user===(currentUser.mobile || "guest"));
  document.getElementById("historyList").innerHTML = history.length ? history.map(h=>`
    <div class="workerCard">
      <p><b>Skill:</b> ${h.skill}</p>
      <p><b>Location:</b> ${h.location}</p>
      <p><b>Date:</b> ${h.date}</p>
    </div>
  `).join("") : "<p>No search history.</p>";
  showPage("profilePage");
}

function saveComplaint(){
  const complaints = JSON.parse(localStorage.getItem("fw_complaints") || "[]");
  complaints.unshift({
    name: document.getElementById("complaintName").value,
    mobile: document.getElementById("complaintMobile").value,
    text: document.getElementById("complaintText").value,
    date: new Date().toLocaleString()
  });
  localStorage.setItem("fw_complaints", JSON.stringify(complaints));
  alert("Complaint submitted ✅");
}

function seedWorkers(){
  const demo = [
    {id:Date.now()+1, ownerMobile:"demo", name:"Ramesh Kumar", skill:"Plumber", country:"India", state:"Punjab", city:"Jalandhar", village:"", area:"Model Town", exp:"5", payment:"₹600/day", photo:"", date:new Date().toLocaleString()},
    {id:Date.now()+2, ownerMobile:"demo", name:"Aman Singh", skill:"Electrician", country:"India", state:"Punjab", city:"Ludhiana", village:"", area:"Civil Lines", exp:"4", payment:"₹700/day", photo:"", date:new Date().toLocaleString()},
    {id:Date.now()+3, ownerMobile:"demo", name:"Sohan Lal", skill:"Mason / Raj Mistri", country:"India", state:"Haryana", city:"Ambala", village:"", area:"Cantt", exp:"8", payment:"₹900/day", photo:"", date:new Date().toLocaleString()}
  ];
  saveWorkers([...demo, ...getWorkers()]);
  renderWorkers();
}

if(currentUser){
  document.getElementById("welcomeUser").innerText = "Welcome, " + currentUser.name;
}
