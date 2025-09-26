/******************** بيانات الموظفين ********************/
const EMPLOYEES = [
  "Amna Al-Shehhi", "Saman", "Sufiyan", "Subhan", "Vangelyn", "Swaroop",
  "Nada Farag", "Aya", "Maysa", "Rajeh", "Jaber", "Ali Amallah", "Riham Al-Abri",
  "Maryam Al-Futaisi", "Salma Al-Shibli", "Raqia Al-Suri", "Jihad | Operations",
  "Nada | Operations", "Aisha | Operations", "Kholoud | Operations",
  "Israa – Hormoz Designer", "Mona Ibrahim", "Trusila Thuo",
  "Kholoud | Marketing", "Alia | Marketing"
];

/******************** عناصر الصفحة ********************/
const searchInput = document.getElementById("search");
const suggestions = document.getElementById("suggestions");
const employeeSelect = document.getElementById("employee");
const btnIn = document.getElementById("btn-in");
const btnOut = document.getElementById("btn-out");
const submitBtn = document.getElementById("submitBtn");
const clearLocalBtn = document.getElementById("clearLocalBtn");
const statusDot = document.getElementById("statusDot");
const accuracyBadge = document.getElementById("accuracyBadge");
const hint = document.getElementById("hint");
const logBody = document.getElementById("logBody");

let currentAction = null; // دخول / انصراف

/******************** ملء القائمة ********************/
function fillEmployees() {
  employeeSelect.innerHTML = '<option value="">— اختر —</option>';

  const available = EMPLOYEES.filter(name => !localStorage.getItem("lastLog:" + name));

  if (available.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "✔ كل الموظفين سجلوا";
    employeeSelect.appendChild(opt);
    return;
  }

  available.forEach(name => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    employeeSelect.appendChild(opt);
  });
}

/******************** البحث بالكتابة ********************/
searchInput.addEventListener("input", () => {
  const filter = searchInput.value.toLowerCase();
  suggestions.innerHTML = "";
  if (!filter) {
    suggestions.classList.add("hidden");
    return;
  }

  const available = EMPLOYEES.filter(name => !localStorage.getItem("lastLog:" + name));
  const matches = available.filter(e => e.toLowerCase().includes(filter));

  if (!matches.length) {
    suggestions.classList.add("hidden");
    return;
  }

  matches.forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    li.onclick = () => {
      employeeSelect.value = name;
      searchInput.value = name;
      suggestions.classList.add("hidden");
    };
    suggestions.appendChild(li);
  });

  suggestions.classList.remove("hidden");
});

document.addEventListener("click", (e) => {
  if (!searchInput.contains(e.target) && !suggestions.contains(e.target)) {
    suggestions.classList.add("hidden");
  }
});

/******************** اختيار نوع الحركة ********************/
btnIn.addEventListener("click", () => {
  currentAction = "دخول";
  btnIn.classList.add("btn-primary");
  btnOut.classList.remove("btn-primary");
  hint.textContent = "✔ اخترت تسجيل دخول";
});

btnOut.addEventListener("click", () => {
  currentAction = "انصراف";
  btnOut.classList.add("btn-primary");
  btnIn.classList.remove("btn-primary");
  hint.textContent = "✔ اخترت تسجيل انصراف";
});

/******************** تحديد الموقع ********************/
function getGeo() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("المتصفح لا يدعم تحديد الموقع"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        resolve({
          latitude: p.coords.latitude,
          longitude: p.coords.longitude,
          accuracy_m: p.coords.accuracy
        });
      },
      (err) => {
        reject(new Error("فشل تحديد الموقع: " + err.message));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

/******************** تسجيل الحضور/الانصراف ********************/
submitBtn.addEventListener("click", () => {
  const name = employeeSelect.value || searchInput.value;
  if (!name) {
    hint.textContent = "❌ اختر اسم الموظف أولاً";
    return;
  }
  if (!currentAction) {
    hint.textContent = "❌ اختر نوع الحركة (دخول / انصراف)";
    return;
  }

  hint.textContent = "⏳ جاري تحديد الموقع...";
  getGeo().then((geo) => {
    hint.textContent = `✔ ${name} تم تسجيل ${currentAction} (خط العرض: ${geo.latitude.toFixed(
      4
    )}, خط الطول: ${geo.longitude.toFixed(4)})`;

    accuracyBadge.textContent = "دقة: " + geo.accuracy_m + " متر";
    statusDot.textContent = "تم ✔";
    statusDot.className = "status ok";

    // تخزين محلي
    const now = new Date().toLocaleString("ar-EG");
    const log = { name, action: currentAction, time: now, lat: geo.latitude, lng: geo.longitude };
    localStorage.setItem("lastLog:" + name, JSON.stringify(log));

    addLogToTable(log);

    // تحديث القائمة
    fillEmployees();
    searchInput.value = "";
  }).catch((e) => {
    hint.textContent = "❌ " + e.message;
    statusDot.textContent = "خطأ";
    statusDot.className = "status err";
  });
});

/******************** عرض آخر السجلات ********************/
function addLogToTable(log) {
  if (!log) return;
  if (logBody.querySelector(".empty")) logBody.innerHTML = "";

  const row = document.createElement("div");
  row.className = "row-item";
  row.innerHTML = `
    <div>${log.name}</div>
    <div><span class="badge ${log.action === "دخول" ? "in" : "out"}">${log.action}</span></div>
    <div class="location">📍 ${log.lat.toFixed(4)}, ${log.lng.toFixed(4)}</div>
    <div class="time">${log.time}</div>
  `;
  logBody.prepend(row);
}

function loadLogs() {
  logBody.innerHTML = '<div class="empty">لا توجد سجلات بعد</div>';
  EMPLOYEES.forEach((name) => {
    const data = localStorage.getItem("lastLog:" + name);
    if (data) {
      addLogToTable(JSON.parse(data));
    }
  });
}

/******************** مسح السجلات ********************/
clearLocalBtn.addEventListener("click", () => {
  EMPLOYEES.forEach((name) => localStorage.removeItem("lastLog:" + name));
  logBody.innerHTML = '<div class="empty">لا توجد سجلات بعد</div>';
  fillEmployees();
  hint.textContent = "✔ تم مسح السجلات المحلية";
});

/******************** تحميل مبدئي ********************/
fillEmployees();
loadLogs();
