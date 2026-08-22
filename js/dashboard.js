/* ==========================================================================
   EduFlex — Lógica del Dashboard Avanzado (`js/dashboard.js`)
   Manejo Estricto de Permisos por Docente y Registro del Coordinador
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const currentUserData = sessionStorage.getItem("currentUser");
  if (!currentUserData) {
    window.location.href = "index.html";
    return;
  }

  const loggedInUser = JSON.parse(currentUserData);
  let usersDB = JSON.parse(localStorage.getItem("usersDB")) || [];
  let currentUser = usersDB.find(u => u.user === loggedInUser.user) || loggedInUser;

  const welcomeMessage = document.getElementById("welcomeMessage");
  const roleBadge = document.getElementById("roleBadge");
  const coordinatorView = document.getElementById("coordinatorView");
  const teacherView = document.getElementById("teacherView");
  const gridContainer = document.getElementById("moodleCoursesContainer");
  const gridTitle = document.getElementById("gridTitle");

  // 1. EVALUAR JERARQUÍA DE ROLES
  if (currentUser.role === "coordinador") {
    welcomeMessage.innerHTML = `¡Bienvenido, <span>${currentUser.fullName}</span>!`;
    roleBadge.innerText = "SISTEMA CENTRAL — COORDINACIÓN ACADÉMICA";
    coordinatorView.style.display = "block";
    teacherView.style.display = "none";
    gridTitle.innerText = "Lista de control global de aulas";
    
    initCoordinatorPanel();
  } 
  else if (currentUser.role === "docente") {
    welcomeMessage.innerHTML = `¡Bienvenido, <span>${currentUser.fullName}</span>!`;
    roleBadge.innerText = `DOCENTE DE ENFASIS: ${currentUser.materiaAsignada.toUpperCase()}`;
    coordinatorView.style.display = "none";
    teacherView.style.display = "block";
    gridTitle.style.display = "block";
    
    document.getElementById("materiaDocenteInfo").innerText = `⚠️ Su cuenta solo tiene permisos para manipular los datos de la asignatura: [${currentUser.materiaAsignada.toUpperCase()}]. Las demás áreas permanecerán bloqueadas.`;
    
    initTeacherPanel(currentUser.materiaAsignada);
  } 
  else {
    welcomeMessage.innerHTML = `¡Hola, <span>${currentUser.fullName}</span>! 👋`;
    roleBadge.innerText = "AULA VIRTUAL — PORTAL DEL ALUMNO";
    coordinatorView.style.display = "none";
    teacherView.style.display = "none";
    
    renderMoodleGrid(currentUser.materias, null);
  }

  // 2. RENDERIZAR TABLERO ESTILO MOODLE CON RESALTADO DE PERMISO
  function renderMoodleGrid(materiasObj, materiaPermitidaDocente) {
    gridContainer.innerHTML = "";
    if (!materiasObj) return;

    Object.keys(materiasObj).forEach(key => {
      const m = materiasObj[key];
      const card = document.createElement("div");
      card.className = "moodle-card";

      // Si es la materia que dicta el docente, se ilumina en azul, si no, se queda en gris neutro
      const esMateriaEditable = (materiaPermitidaDocente === key || materiaPermitidaDocente === null);
      const bannerClass = esMateriaEditable ? "moodle-card-banner active-subject" : "moodle-card-banner";

      card.innerHTML = `
        <div class="${bannerClass}">
          ${m.nombre}
          <div style="font-size:0.65rem; font-weight:400; opacity:0.8; margin-top:2px;">
            ${esMateriaEditable ? '✓ Permiso de Modificación' : '🔒 Solo Lectura (Bloqueado)'}
          </div>
        </div>
        <div class="moodle-card-body" style="opacity: ${esMateriaEditable ? '1' : '0.6'}">
          <div class="moodle-item"><span>Guía:</span><span>${m.guia}</span></div>
          <div class="moodle-item"><span>Trabajos:</span><span>${m.trabajo}</span></div>
          <div class="moodle-item"><span>Examen/Parcial:</span><span>${m.examen}</span></div>
          <div class="moodle-item" style="margin-top:6px; border-top:1px solid #e2e8f0; padding-top:6px;">
            <span style="font-weight:600;">Nota Definitiva:</span>
            <span class="nota-final" style="color: ${parseFloat(m.final) >= 3.0 ? '#10b981' : '#ef4444'}">${m.final}</span>
          </div>
        </div>
      `;
      gridContainer.appendChild(card);
    });
  }

  // 3. MÓDULO EXCLUSIVO DEL COORDINADOR: REGISTRO CON PREFIJOS
  function initCoordinatorPanel() {
    const frm = document.getElementById("frmCoordinatorRegister");
    
    // Vista previa de todos los alumnos en el sistema para el coordinador
    const primerEstudiante = usersDB.find(u => u.role === "student");
    if (primerEstudiante) renderMoodleGrid(primerEstudiante.materias, null);

    frm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const rawName = document.getElementById("newName").value.trim();
      const email = document.getElementById("newEmail").value.trim();
      const user = document.getElementById("newUser").value.trim();
      const pass = document.getElementById("newPass").value;
      const role = document.getElementById("newRole").value;
      const materia = document.getElementById("newMateriaAsignada").value;

      if (usersDB.some(u => u.user === user)) {
        alert("El nombre de usuario ya está tomado.");
        return;
      }

      // REQUERIMIENTO: Añadir prefijo automático según el rol seleccionado
      const finalFullName = role === "student" ? `Alumno: ${rawName}` : `Docente: ${rawName}`;

      const newUserObj = {
        fullName: finalFullName,
        email: email,
        user: user,
        password: pass,
        role: role,
        materiaAsignada: role === "docente" ? materia : "ninguna",
        progreso: "0",
        materias: {
          matematicas: { nombre: "Matemáticas", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          fisica: { nombre: "Física", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          quimica: { nombre: "Química", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          estadistica: { nombre: "Estadística", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          calculo: { nombre: "Cálculo", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          ingles: { nombre: "Idioma Extranjero (Inglés)", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          programacion: { nombre: "Lógica de Programación", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" }
        }
      };

      usersDB.push(newUserObj);
      localStorage.setItem("usersDB", JSON.stringify(usersDB));
      
      alert(`¡Usuario registrado correctamente!\nGuardado como: "${finalFullName}"`);
      frm.reset();
    });
  }

  // 4. MÓDULO DEL DOCENTE CON CONTROL ESTRICTO DE ASIGNATURA
  function initTeacherPanel(materiaDocenteKey) {
    const studentSelect = document.getElementById("teacherSelectStudent");
    studentSelect.innerHTML = "";

    usersDB.forEach((u, index) => {
      if (u.role === "student") {
        const option = document.createElement("option");
        option.value = index;
        option.innerText = u.fullName;
        studentSelect.appendChild(option);
      }
    });

    function loadStudentMateria() {
      const idx = studentSelect.value;
      if (!idx) return;
      const mat = usersDB[idx].materias[materiaDocenteKey];

      document.getElementById("editGuia").value = mat.guia;
      document.getElementById("editTrabajo").value = mat.trabajo;
      document.getElementById("editExamen").value = mat.examen;

      // Renderizar cuadrícula al docente: Su materia saldrá editable (azul), las otras bloqueadas (gris)
      renderMoodleGrid(usersDB[idx].materias, materiaDocenteKey);
    }

    studentSelect.addEventListener("change", loadStudentMateria);
    loadStudentMateria();

    // Guardar Calificación (Filtro Estricto)
    document.getElementById("frmTeacherManipulate").addEventListener("submit", (e) => {
      e.preventDefault();
      const idx = studentSelect.value;
      
      const g = document.getElementById("editGuia").value;
      const t = parseFloat(document.getElementById("editTrabajo").value).toFixed(1);
      const ex = parseFloat(document.getElementById("editExamen").value).toFixed(1);
      const calcFinal = ((t * 0.4) + (ex * 0.6)).toFixed(1);

      // Guardar únicamente en el espacio de la materia autorizada
      usersDB[idx].materias[materiaDocenteKey] = {
        nombre: usersDB[idx].materias[materiaDocenteKey].nombre,
        guia: g, trabajo: t, examen: ex, final: calcFinal
      };

      localStorage.setItem("usersDB", JSON.stringify(usersDB));
      alert(`Calificación guardada con éxito para la asignatura de ${materiaDocenteKey.toUpperCase()}`);
      renderMoodleGrid(usersDB[idx].materias, materiaDocenteKey);
    });
  }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("currentUser");
    window.location.href = "index.html";
  });
});
