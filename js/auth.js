/* ==========================================================================
   EduFlex — Lógica de Autenticación (`js/auth.js`)
   Base de datos inicializada con roles estrictos y prefijos automáticos
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // --- INICIALIZAR BASE DE DATOS EDITABLE ---
  if (!localStorage.getItem("usersDB")) {
    const defaultUsers = [
      {
        fullName: "Coordinador Académico",
        email: "coordinador@unisalamanca.edu.co",
        user: "coordinador",
        password: "123",
        role: "coordinador",
        materiaAsignada: "todas"
      },
      {
        fullName: "Docente: Eduardo Romero",
        email: "eduardo@unisalamanca.edu.co",
        user: "eduardo",
        password: "123",
        role: "docente",
        materiaAsignada: "fisica" // Solo manipula Física
      },
      {
        fullName: "Docente: Yurleydis Vanessa",
        email: "yurleydis@unisalamanca.edu.co",
        user: "yurleydis",
        password: "123",
        role: "docente",
        materiaAsignada: "programacion" // Solo manipula Lógica de Programación
      },
      {
        fullName: "Alumno: Pablo Miguel Sánchez",
        email: "pablo.sanchez718@unisalamanca.edu.co",
        user: "alumno",
        password: "123",
        role: "student",
        progreso: "85",
        materias: {
          matematicas: { nombre: "Matemáticas", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          fisica: { nombre: "Física", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          quimica: { nombre: "Química", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          estadistica: { nombre: "Estadística", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          calculo: { nombre: "Cálculo", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          ingles: { nombre: "Idioma Extranjero (Inglés)", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" },
          programacion: { nombre: "Lógica de Programación", guia: "Disponible", trabajo: "0.0", examen: "0.0", final: "0.0" }
        }
      }
    ];
    localStorage.setItem("usersDB", JSON.stringify(defaultUsers));
  }

  // --- NOTIFICACIONES TOAST ---
  function showToast(message, type = "success") {
    let toastContainer = document.querySelector(".toast-container");
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.className = "toast-container";
      Object.assign(toastContainer.style, { position: "fixed", top: "24px", right: "24px", zIndex: "9999", display: "flex", flexDirection: "column", gap: "10px" });
      document.body.appendChild(toastContainer);
    }
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerText = message;
    Object.assign(toast.style, { padding: "16px 24px", borderRadius: "8px", fontWeight: "500", fontSize: "0.92rem", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", animation: "card-rise 300ms ease", transition: "opacity 400ms ease, transform 400ms ease", backgroundColor: type === "success" ? "#e6f9f6" : "#fdeeec", color: type === "success" ? "#0f9c8c" : "#e0432b", borderLeft: `4px solid ${type === "success" ? "#14b8a6" : "#e0432b"}` });
    toastContainer.appendChild(toast);
    setTimeout(() => { toast.style.opacity = "0"; toast.style.transform = "translateY(-10px)"; setTimeout(() => toast.remove(), 400); }, 4000);
  }

  // --- LOGIN ---
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    const passwordInput = document.getElementById("loginPassword");
    document.getElementById("togglePasswordBtn").addEventListener("click", () => {
      const isPassword = passwordInput.getAttribute("type") === "password";
      passwordInput.setAttribute("type", isPassword ? "text" : "password");
    });

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const identifier = document.getElementById("loginIdentifier").value.trim();
      const password = passwordInput.value;

      const users = JSON.parse(localStorage.getItem("usersDB"));
      const userFound = users.find(u => (u.user === identifier || u.email === identifier) && u.password === password);

      if (userFound) {
        showToast(`¡Bienvenido!`, "success");
        sessionStorage.setItem("currentUser", JSON.stringify(userFound));
        setTimeout(() => { window.location.href = "dashboard.html"; }, 1000);
      } else {
        showToast("Credenciales incorrectas.", "error");
      }
    });
  }
});
