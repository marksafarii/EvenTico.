document.addEventListener("DOMContentLoaded", () => {
  // Declare Lucide Icons variable
  const lucide = window.lucide

  // Initialize Lucide Icons
  lucide.createIcons()

  // Theme Toggle Logic
  const themeToggle = document.getElementById("theme-toggle")
  const body = document.body

  themeToggle.addEventListener("click", () => {
    if (body.classList.contains("light-theme")) {
      body.classList.replace("light-theme", "dark-theme")
      localStorage.setItem("theme", "dark")
    } else {
      body.classList.replace("dark-theme", "light-theme")
      localStorage.setItem("theme", "light")
    }
  })

  // Check saved theme
  const savedTheme = localStorage.getItem("theme")
  if (savedTheme === "dark") {
    body.classList.replace("light-theme", "dark-theme")
  }

  // Modal Logic
  const authModal = document.getElementById("auth-modal")
  const loginTrigger = document.getElementById("login-trigger")
  const signupTrigger = document.getElementById("signup-trigger")
  const closeButtons = document.querySelectorAll(".close-modal")

  const openModal = (type) => {
    authModal.classList.add("active")
    switchForm(type)
  }

  loginTrigger.addEventListener("click", () => openModal("login"))
  signupTrigger.addEventListener("click", () => openModal("signup"))

  closeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      authModal.classList.remove("active")
    })
  })

  // Form Switching
  const showLoginBtn = document.getElementById("show-login")
  const showSignupBtn = document.getElementById("show-signup")
  const loginForm = document.getElementById("login-form")
  const signupForm = document.getElementById("signup-form")

  const switchForm = (type) => {
    if (type === "login") {
      showLoginBtn.classList.add("active")
      showSignupBtn.classList.remove("active")
      loginForm.classList.add("active")
      signupForm.classList.remove("active")
    } else {
      showSignupBtn.classList.add("active")
      showLoginBtn.classList.remove("active")
      signupForm.classList.add("active")
      loginForm.classList.remove("active")
    }
  }

  showLoginBtn.addEventListener("click", () => switchForm("login"))
  showSignupBtn.addEventListener("click", () => switchForm("signup"))

  // Sidebar Navigation Highlighting
  const navItems = document.querySelectorAll(".nav-links li")
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      navItems.forEach((i) => i.classList.remove("active"))
      item.classList.add("active")

      // In a real app, this would handle page navigation
      const section = item.getAttribute("data-section")
      console.log(`Navigating to: ${section}`)
    })
  })

  // Close modal on outside click
  window.addEventListener("click", (e) => {
    if (e.target === authModal) {
      authModal.classList.remove("active")
    }
  })

  // Handle Form Submissions (Demo)
  const forms = document.querySelectorAll("form")
  forms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault()
      alert("Success! Redirecting you to the dashboard...")
      authModal.classList.remove("active")
    })
  })
})
