const calendar = document.getElementById("calendar");
const monthYearEl = document.getElementById("monthYear");
let date = new Date();

function showView(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.sidebar-item').forEach(s => s.classList.remove('active'));
  document.getElementById('view-' + view).classList.add('active');
  document.getElementById('nav-' + view).classList.add('active');
  if (view === 'dashboard') renderDashboard();
}

function openSchedule() {
  document.getElementById("schedule").style.display = "flex";
}

function closePopup() {
  document.getElementById("schedule").style.display = "none";
  clearForm();
  document.getElementById("schedule").removeAttribute("data-edit-id"); // reset edit
}

function clearForm() {
  ["name", "doctor", "hospital", "specialty", "date", "time", "notes"].forEach(id => {
    document.getElementById(id).value = "";
  });
}

function saveAppointment() {
  const name = document.getElementById("name").value.trim();
  const doctor = document.getElementById("doctor").value.trim();
  const hospital = document.getElementById("hospital").value;
  const specialty = document.getElementById("specialty").value;
  const dateInput = document.getElementById("date").value;
  const timeInput = document.getElementById("time").value;
  const notes = document.getElementById("notes").value.trim();

  if (!name || !doctor || !dateInput || !timeInput) {
    alert("Please fill in all required fields");
    return;
  }

  let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
  const editId = document.getElementById("schedule").getAttribute("data-edit-id");

  if (editId) {
    // ✏️ UPDATE
    appointments = appointments.map(a => {
      if (a.id == editId) {
        return { ...a, name, doctor, hospital, specialty, date: dateInput, time: timeInput, notes };
      }
      return a;
    });
  } else {
    // ➕ NEW
    appointments.push({
      id: Date.now(),
      name,
      doctor,
      hospital,
      specialty,
      date: dateInput,
      time: timeInput,
      notes,
      status: "Arrived"
    });
  }

  localStorage.setItem("appointments", JSON.stringify(appointments));
  closePopup();
  renderCalendar();
  renderDashboard();

  alert(editId ? "Appointment updated!" : "Appointment saved!");
}

function editAppointment(id) {
  let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
  const appt = appointments.find(a => a.id === id);
  if (!appt) return;

  openSchedule();

  document.getElementById("name").value = appt.name;
  document.getElementById("doctor").value = appt.doctor;
  document.getElementById("hospital").value = appt.hospital;
  document.getElementById("specialty").value = appt.specialty;
  document.getElementById("date").value = appt.date;
  document.getElementById("time").value = appt.time;
  document.getElementById("notes").value = appt.notes;

  document.getElementById("schedule").setAttribute("data-edit-id", id);
}

function deleteAppointment(id) {
  if (confirm("Are you sure you want to delete this appointment?")) {
    let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
    appointments = appointments.filter(a => a.id !== id);
    localStorage.setItem("appointments", JSON.stringify(appointments));
    renderCalendar();
    renderDashboard();
  }
}

function formatTime12(time24) {
  if (!time24) return '';
  const [hours, minutes] = time24.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'pm' : 'am';
  const h12 = hour % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function renderCalendar() {
  calendar.innerHTML = "";
  const year = date.getFullYear();
  const month = date.getMonth();
  const appointments = JSON.parse(localStorage.getItem("appointments")) || [];

  const days = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
  days.forEach(d => calendar.innerHTML += `<div class="day-name">${d}</div>`);

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  monthYearEl.innerText = date.toLocaleString("default", {
    month: "long",
    year: "numeric"
  });

  for (let i = 0; i < firstDay; i++) calendar.innerHTML += `<div></div>`;

  for (let i = 1; i <= lastDate; i++) {
    const fullDate = `${year}-${String(month + 1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
    const dayAppts = appointments.filter(a => a.date === fullDate);

    let apptHTML = "";
    dayAppts.forEach(a => {
      apptHTML += `
      <div class="event">
        <div>👤 ${a.name}</div>
        <div>${formatTime12(a.time)}</div>
        <div>
          <span onclick="editAppointment(${a.id})">✏️</span>
          <span onclick="deleteAppointment(${a.id})">🗑️</span>
        </div>
      </div>`;
    });

    calendar.innerHTML += `<div class="day">${i}${apptHTML}</div>`;
  }
}

function renderDashboard() {
  let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
  const tbody = document.getElementById("dash-tbody");

  if (!tbody) return;

  if (appointments.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">No data</td></tr>`;
    return;
  }

  tbody.innerHTML = appointments.map(a => `
    <tr>
      <td>${a.name}</td>
      <td>${a.doctor}</td>
      <td>${a.hospital || '-'}</td>
      <td>${a.specialty || '-'}</td>
      <td>${formatDateDisplay(a.date)}</td>
       <td>${a.time }</td>
      <td>${a.action || '-'}
        <button onclick="editAppointment(${a.id})">✏️</button>
        <button onclick="deleteAppointment(${a.id})">🗑️</button>
      </td>
    </tr>
  `).join('');
}

function prevMonth() { date.setMonth(date.getMonth() - 1); renderCalendar(); }
function nextMonth() { date.setMonth(date.getMonth() + 1); renderCalendar(); }

document.getElementById("schedule").addEventListener("click", function (e) {
  if (e.target === this) closePopup();
});

renderCalendar();