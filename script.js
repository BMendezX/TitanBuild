const menuBtn = document.getElementById("menuBtn");
const mainNav = document.getElementById("mainNav");
const themeBtn = document.getElementById("themeBtn");
const DEFAULT_CAROUSEL_FALLBACK = "Imgs/ResidencialPremium.webp";
const GROQ_API_KEY = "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";
const GROQ_MODELS = ["llama-3.3-70b-versatile", "llama-3.1-70b-versatile", "llama-3.1-8b-instant"];
const PREQUALIFICATION_STATE = { summary: "", answers: [] };

function setBackgroundWithFallback(el, rawPath, fallbackRawPath = DEFAULT_CAROUSEL_FALLBACK) {
  if (!el || !rawPath) return;

  const primary = String(rawPath).trim();
  const fallback = String(fallbackRawPath).trim();

  const testImage = (src, onOk, onFail) => {
    const img = new Image();
    img.onload = onOk;
    img.onerror = onFail;
    img.src = src;
  };

  testImage(
    primary,
    () => {
      el.style.backgroundImage = `url('${primary}')`;
      el.classList.add("is-loaded");
    },
    () => {
      testImage(
        fallback,
        () => {
          el.style.backgroundImage = `url('${fallback}')`;
          el.classList.add("is-loaded");
        },
        () => {
          el.style.backgroundImage = "url('Imgs/Imagencarrusel1.webp')";
          el.classList.add("is-loaded");
        }
      );
    }
  );
}

function getPrequalificationSummaryText() {
  if (!PREQUALIFICATION_STATE.summary) return "";
  const answersText = PREQUALIFICATION_STATE.answers.length
    ? `Respuestas: ${PREQUALIFICATION_STATE.answers.join(" | ")}`
    : "Respuestas: No registradas";
  return `${PREQUALIFICATION_STATE.summary}\n${answersText}`;
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeBtn) {
    const isDark = theme === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Desactivar modo oscuro" : "Activar modo oscuro");
    themeBtn.textContent = isDark ? "☀" : "🌙";
    themeBtn.title = isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  }
}

function initThemeToggle() {
  const savedTheme = window.localStorage.getItem("titanbuild-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  if (!themeBtn) return;

  themeBtn.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    window.localStorage.setItem("titanbuild-theme", nextTheme);
    applyTheme(nextTheme);
  });
}

if (menuBtn && mainNav) {
  menuBtn.addEventListener("click", () => {
    const open = mainNav.classList.toggle("show");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.classList.toggle("is-open", open);
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!mainNav.classList.contains("show")) return;
      mainNav.classList.remove("show");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.classList.remove("is-open");
    });
  });
}

const links = document.querySelectorAll(".main-nav a");

function setActiveNavByPage() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  links.forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle("active", href === current);
  });
}

function initRevealAnimation() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");
  const whatsappNumber = "573238654454";

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.classList.remove("is-error", "is-success");
    if (type) {
      status.classList.add(type === "error" ? "is-error" : "is-success");
    }
  };

  const buildProposalData = ({ name, email, projectType, message, diagnosis }) => {
    const getEstimatedCosts = (type) => {
      const normalized = (type || "").toLowerCase();

      if (normalized.includes("comercial")) {
        return [
          ["Diseno y planificacion", "$18M - $35M"],
          ["Materiales y estructura", "$90M - $210M"],
          ["Acabados y adecuaciones", "$45M - $120M"],
          ["Direccion tecnica", "$12M - $28M"],
          ["Total referencial", "$165M - $393M"],
        ];
      }

      if (normalized.includes("remodel")) {
        return [
          ["Diseno y levantamiento", "$8M - $18M"],
          ["Materiales base", "$35M - $90M"],
          ["Acabados", "$22M - $64M"],
          ["Supervision", "$6M - $14M"],
          ["Total referencial", "$71M - $186M"],
        ];
      }

      return [
        ["Diseno y planificacion", "$15M - $30M"],
        ["Materiales y estructura", "$85M - $180M"],
        ["Acabados", "$40M - $95M"],
        ["Direccion tecnica", "$10M - $22M"],
        ["Total referencial", "$150M - $327M"],
      ];
    };

    return {
      date: new Date().toLocaleDateString("es-CO"),
      client: name || "No especificado",
      email: email || "No especificado",
      projectType: projectType || "No especificado",
      message: message || "Sin detalle.",
      diagnosis: diagnosis || "No aplicado.",
      nextSteps: [
        "Revisar alcance tecnico y prioridades del cliente.",
        "Definir visita o llamada de levantamiento.",
        "Preparar cotizacion formal segun planos y requerimientos.",
      ],
      contact: ["WhatsApp: +57 323 865 4454", "Correo: contacto@titanbuild.com"],
      costs: getEstimatedCosts(projectType),
    };
  };

  const downloadProposalPdf = (proposalData, fileSuffix = "general") => {
    const jsPdfNamespace = window.jspdf;
    if (!jsPdfNamespace || typeof jsPdfNamespace.jsPDF !== "function") {
      return false;
    }

    const doc = new jsPdfNamespace.jsPDF({ unit: "pt", format: "a4" });
    const margin = 34;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - margin * 2;
    const cardWidth = (maxWidth - 12) / 2;
    const bottomLimit = pageHeight - margin - 26;

    let y = margin;

    const clampText = (text, maxChars) => {
      const normalized = String(text || "").replace(/\s+/g, " ").trim();
      if (normalized.length <= maxChars) return normalized;
      return `${normalized.slice(0, maxChars - 3)}...`;
    };

    const fits = (requiredHeight) => y + requiredHeight <= bottomLimit;

    const drawHeader = () => {
      doc.setFillColor(20, 70, 130);
      doc.roundedRect(margin, y, maxWidth, 72, 10, 10, "F");

      const logoElement = document.getElementById("pdfLogoSource");
      if (logoElement && logoElement.complete && logoElement.naturalWidth > 0) {
        try {
          doc.addImage(logoElement, "PNG", margin + 14, y + 12, 34, 34);
        } catch {
          doc.setFillColor(255, 255, 255);
          doc.circle(margin + 30, y + 28, 14, "F");
        }
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.setTextColor(255, 255, 255);
      doc.text("TITANBUILD", margin + 56, y + 28);
      doc.setFontSize(10.5);
      doc.setFont("helvetica", "normal");
      doc.text("Propuesta Inicial de Proyecto", margin + 56, y + 46);
      doc.text(`Fecha: ${proposalData.date}`, margin + 56, y + 61);
      y += 84;
    };

    const drawInfoCard = (x, top, title, value) => {
      doc.setFillColor(244, 248, 253);
      doc.setDrawColor(210, 224, 240);
      doc.roundedRect(x, top, cardWidth, 50, 8, 8, "FD");
      doc.setTextColor(49, 82, 118);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(title, x + 10, top + 15);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const valueLines = doc.splitTextToSize(clampText(value, 65), cardWidth - 20);
      doc.text(valueLines[0] || "", x + 10, top + 33);
    };

    const drawSection = (title, body, options = {}) => {
      const titleHeight = 16;
      const textLines = Array.isArray(body)
        ? body.flatMap((line) => doc.splitTextToSize(line, maxWidth - 24))
        : doc.splitTextToSize(clampText(body, options.maxChars || 280), maxWidth - 24);
      const maxLines = options.maxLines || 5;
      const lineHeight = options.compact ? 12 : 13;
      const safeLines = textLines.slice(0, maxLines);
      if (textLines.length > maxLines) {
        const lastIndex = safeLines.length - 1;
        safeLines[lastIndex] = `${safeLines[lastIndex].replace(/\.{3}$/, "")}...`;
      }
      const contentHeight = Math.max(40, titleHeight + safeLines.length * lineHeight + 18);
      if (!fits(contentHeight + 8)) return;

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(222, 233, 245);
      doc.roundedRect(margin, y, maxWidth, contentHeight, 8, 8, "FD");

      doc.setFillColor(43, 118, 198);
      doc.roundedRect(margin, y, maxWidth, 22, 8, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.text(title, margin + 12, y + 15);

      doc.setTextColor(32, 54, 78);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      let textY = y + 36;

      safeLines.forEach((line) => {
        doc.text(line, margin + 12, textY);
        textY += lineHeight;
      });

      y += contentHeight + 8;
    };

    const drawCostTable = (rows) => {
      const rowHeight = 20;
      const headerHeight = 22;
      const topBarHeight = 22;
      const rowsToRender = rows.slice(0, 5);
      const tableHeight = topBarHeight + headerHeight + rowHeight * rowsToRender.length + 8;
      const col1 = maxWidth * 0.67;
      if (!fits(tableHeight + 10)) return;

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(222, 233, 245);
      doc.roundedRect(margin, y, maxWidth, tableHeight, 8, 8, "FD");

      doc.setFillColor(43, 118, 198);
      doc.roundedRect(margin, y, maxWidth, topBarHeight, 8, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.text("Estimacion referencial de costos", margin + 12, y + 15);

      let rowY = y + topBarHeight;
      doc.setFillColor(240, 246, 253);
      doc.rect(margin + 1, rowY, maxWidth - 2, headerHeight, "F");
      doc.setTextColor(46, 70, 97);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("Concepto", margin + 10, rowY + 14);
      doc.text("Rango", margin + maxWidth - 10, rowY + 14, { align: "right" });

      rowY += headerHeight;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      rowsToRender.forEach((row, index) => {
        if (index % 2 === 0) {
          doc.setFillColor(249, 252, 255);
          doc.rect(margin + 1, rowY, maxWidth - 2, rowHeight, "F");
        }
        doc.setTextColor(40, 62, 88);
        const concept = clampText(row[0], 42);
        doc.text(concept, margin + 10, rowY + 14);
        doc.text(row[1], margin + maxWidth - 10, rowY + 14, { align: "right" });
        doc.setDrawColor(228, 236, 245);
        doc.line(margin + col1, rowY, margin + col1, rowY + rowHeight);
        rowY += rowHeight;
      });

      y += tableHeight + 8;
    };

    const drawSignatureBlock = () => {
      const blockHeight = 70;
      if (!fits(blockHeight)) {
        y = bottomLimit - blockHeight;
      }
      doc.setTextColor(46, 68, 94);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.text("Validacion de propuesta", margin, y + 12);

      const sigY = y + 38;
      const leftX = margin;
      const rightX = margin + maxWidth / 2 + 10;
      const lineWidth = maxWidth / 2 - 24;

      doc.setDrawColor(167, 184, 205);
      doc.line(leftX, sigY, leftX + lineWidth, sigY);
      doc.line(rightX, sigY, rightX + lineWidth, sigY);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(95, 113, 136);
      doc.text("Asesor TitanBuild", leftX, sigY + 14);
      doc.text("Cliente", rightX, sigY + 14);

      y += blockHeight;
    };

    drawHeader();
    if (!fits(56)) return false;
    drawInfoCard(margin, y, "CLIENTE", proposalData.client);
    drawInfoCard(margin + cardWidth + 12, y, "CORREO", proposalData.email);
    y += 56;
    if (!fits(56)) return false;
    drawInfoCard(margin, y, "TIPO DE PROYECTO", proposalData.projectType);
    drawInfoCard(margin + cardWidth + 12, y, "CANAL PRIORITARIO", "WhatsApp y correo");
    y += 62;

    drawSection("Resumen del requerimiento", proposalData.message, { maxLines: 5, maxChars: 320 });
    drawSection("Diagnostico rapido", proposalData.diagnosis, { maxLines: 4, maxChars: 230 });
    drawCostTable(proposalData.costs);
    drawSection("Siguientes pasos recomendados", proposalData.nextSteps.map((step, index) => `${index + 1}. ${step}`), {
      maxLines: 4,
      compact: true,
    });
    drawSection("Canales de atencion", proposalData.contact, { compact: true, maxLines: 3 });
    drawSignatureBlock();

    doc.setTextColor(102, 122, 145);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.text("Documento preliminar generado automaticamente por TitanBuild.", margin, pageHeight - margin);

    doc.save(`propuesta_titanbuild_${fileSuffix}.pdf`);
    return true;
  };

  const proposalButtons = document.querySelectorAll("[data-download-proposal]");
  if (proposalButtons.length) {
    proposalButtons.forEach((proposalBtn) => {
      proposalBtn.addEventListener("click", () => {
      const name = form.nombre ? form.nombre.value.trim() : "";
      const email = form.correo ? form.correo.value.trim() : "";
      const projectType = form.tipo ? form.tipo.value : "";
      const message = form.mensaje ? form.mensaje.value.trim() : "";
      const diagnosis = getPrequalificationSummaryText();

      const proposalData = buildProposalData({ name, email, projectType, message, diagnosis });
      const suffix = (name || "cliente").toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 18) || "cliente";
      const downloaded = downloadProposalPdf(proposalData, suffix);
      setStatus(
        downloaded
          ? "Descargamos la propuesta inicial en PDF para tu proyecto."
          : "No se pudo generar el PDF en este navegador.",
        downloaded ? "success" : "error"
      );
    });
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.nombre ? form.nombre.value.trim() : "";
    const email = form.correo ? form.correo.value.trim() : "";
    const projectType = form.tipo ? form.tipo.value : "";
    const message = form.mensaje ? form.mensaje.value.trim() : "";

    if (!name || !email || !projectType || message.length < 15) {
      setStatus("Completa todos los campos y escribe un mensaje de al menos 15 caracteres.", "error");
      return;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      setStatus("Ingresa un correo electronico valido.", "error");
      return;
    }

    const diagnosis = getPrequalificationSummaryText();
    const diagnosisWhatsapp = diagnosis ? `Diagnóstico previo: ${diagnosis}` : "Diagnóstico previo: No aplicado";

    const whatsappMessage = encodeURIComponent(
      [
        "Hola, quiero solicitar una cotizacion en TitanBuild.",
        `Nombre: ${name}`,
        `Correo: ${email}`,
        `Tipo de proyecto: ${projectType}`,
        `Detalle: ${message}`,
        diagnosisWhatsapp,
      ].join("\n")
    );

    const proposalData = buildProposalData({ name, email, projectType, message, diagnosis });
    const suffix = name.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 18) || "cliente";
    const downloaded = downloadProposalPdf(proposalData, suffix);
    setStatus(
      downloaded
        ? "Perfecto. Descargamos el PDF y te estamos redirigiendo a WhatsApp para enviar tu solicitud."
        : "No se pudo generar el PDF, pero te estamos redirigiendo a WhatsApp para enviar tu solicitud.",
      downloaded ? "success" : "error"
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`, "_blank", "noopener,noreferrer");
    form.reset();
  });
}

function initGalleryFilter() {
  const filterBtn = document.getElementById("filterBtn");
  const gallery = document.getElementById("galleryGrid");
  if (!filterBtn || !gallery) return;

  const items = Array.from(gallery.querySelectorAll(".gallery-item"));
  let showResidential = true;

  filterBtn.addEventListener("click", () => {
    showResidential = !showResidential;
    filterBtn.textContent = showResidential ? "Filtrar" : "Mostrar todo";

    items.forEach((item) => {
      if (showResidential) {
        item.style.display = "";
        return;
      }

      item.style.display = item.dataset.cat === "residencial" ? "" : "none";
    });
  });
}

function initProjectFilters() {
  const filterButtons = document.querySelectorAll(".filter-chip[data-filter]");
  const projectCards = document.querySelectorAll(".project-card[data-cat]");
  if (!filterButtons.length || !projectCards.length) return;

  const budgetSelect = document.querySelector('[data-advanced-filter="budget"]');
  const timeSelect = document.querySelector('[data-advanced-filter="time"]');
  const citySelect = document.querySelector('[data-advanced-filter="city"]');
  const searchInput = document.querySelector('[data-advanced-filter="search"]');
  const clearFiltersBtn = document.getElementById("clearProjectFilters");
  const resultsText = document.getElementById("projectResults");

  let currentCategory = "all";

  function applyFilter(filter = currentCategory) {
    currentCategory = filter;
    const budget = budgetSelect ? budgetSelect.value : "all";
    const time = timeSelect ? timeSelect.value : "all";
    const city = citySelect ? citySelect.value : "all";
    const search = searchInput ? searchInput.value.trim().toLowerCase() : "";

    filterButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === filter);
    });

    let visibleCount = 0;
    projectCards.forEach((card) => {
      const matchesCategory = filter === "all" || card.dataset.cat === filter;
      const matchesBudget = budget === "all" || card.dataset.budget === budget;
      const matchesTime = time === "all" || card.dataset.time === time;
      const matchesCity = city === "all" || card.dataset.city === city;
      const searchCorpus = `${card.dataset.search || ""} ${card.dataset.cat || ""} ${card.dataset.city || ""}`.toLowerCase();
      const matchesSearch = !search || searchCorpus.includes(search);
      const matches = matchesCategory && matchesBudget && matchesTime && matchesCity && matchesSearch;
      card.style.display = matches ? "" : "none";
      if (matches) visibleCount += 1;
    });

    if (resultsText) {
      resultsText.textContent = `${visibleCount} proyecto${visibleCount === 1 ? "" : "s"} encontrado${visibleCount === 1 ? "" : "s"}`;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });

  [budgetSelect, timeSelect, citySelect].forEach((control) => {
    if (!control) return;
    control.addEventListener("change", () => applyFilter());
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => applyFilter());
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {
      currentCategory = "all";
      if (budgetSelect) budgetSelect.value = "all";
      if (timeSelect) timeSelect.value = "all";
      if (citySelect) citySelect.value = "all";
      if (searchInput) searchInput.value = "";
      applyFilter("all");
    });
  }

  applyFilter("all");
}

function initPrequalificationChat() {
  const chatBox = document.getElementById("prequalChat");
  const choicesBox = document.getElementById("prequalChoices");
  const resetBtn = document.getElementById("prequalReset");
  if (!chatBox || !choicesBox || !resetBtn) return;

  const steps = [
    {
      question: "¿Qué tipo de proyecto tienes?",
      options: [
        { label: "Residencial", score: 2 },
        { label: "Comercial", score: 3 },
        { label: "Remodelación", score: 1 },
      ],
    },
    {
      question: "¿Cuál es el rango de presupuesto aproximado?",
      options: [
        { label: "Hasta $120M", score: 1 },
        { label: "$120M - $300M", score: 2 },
        { label: "Más de $300M", score: 3 },
      ],
    },
    {
      question: "¿Para cuándo necesitas iniciar?",
      options: [
        { label: "Inmediato (0-30 días)", score: 3 },
        { label: "Próximos 2-3 meses", score: 2 },
        { label: "Más adelante", score: 1 },
      ],
    },
    {
      question: "¿Ya cuentas con planos o diseño base?",
      options: [
        { label: "Sí, completos", score: 3 },
        { label: "Parcialmente", score: 2 },
        { label: "No aún", score: 1 },
      ],
    },
  ];

  let currentStep = 0;
  let score = 0;
  let answers = [];

  const addMessage = (text, type) => {
    const message = document.createElement("p");
    message.className = `prequal-message ${type === "user" ? "prequal-message--user" : "prequal-message--bot"}`;
    message.textContent = text;
    chatBox.appendChild(message);
    chatBox.scrollTop = chatBox.scrollHeight;
  };

  const getDiagnosis = (totalScore) => {
    if (totalScore >= 10) {
      return "Perfil de proyecto avanzado. Te recomendamos agendar visita técnica esta semana para propuesta formal.";
    }
    if (totalScore >= 7) {
      return "Perfil de proyecto en maduración. Te recomendamos llamada de diagnóstico y definición de alcance.";
    }
    return "Perfil inicial. Te recomendamos una asesoría base para definir presupuesto, alcance y cronograma.";
  };

  const renderStep = () => {
    choicesBox.innerHTML = "";
    if (currentStep >= steps.length) {
      const result = getDiagnosis(score);
      addMessage(`Resultado: ${result}`, "bot");
      PREQUALIFICATION_STATE.summary = result;
      PREQUALIFICATION_STATE.answers = [...answers];
      return;
    }

    const step = steps[currentStep];
    addMessage(step.question, "bot");

    step.options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "prequal-choice";
      button.textContent = option.label;
      button.addEventListener("click", () => {
        addMessage(option.label, "user");
        answers.push(`${step.question} ${option.label}`);
        score += option.score;
        currentStep += 1;
        renderStep();
      });
      choicesBox.appendChild(button);
    });
  };

  const resetFlow = () => {
    currentStep = 0;
    score = 0;
    answers = [];
    PREQUALIFICATION_STATE.summary = "";
    PREQUALIFICATION_STATE.answers = [];
    chatBox.innerHTML = '<p class="prequal-message prequal-message--bot">Hola, soy TitanBot. Empecemos con tu diagnóstico.</p>';
    renderStep();
  };

  resetBtn.addEventListener("click", resetFlow);
  renderStep();
}

function initCarousel() {
  const track = document.getElementById("heroCarousel");
  const dotsWrap = document.getElementById("carouselDots");
  const prevBtn = document.querySelector("[data-carousel-prev]");
  const nextBtn = document.querySelector("[data-carousel-next]");
  if (!track || !dotsWrap || !prevBtn || !nextBtn) return;

  const slides = Array.from(track.querySelectorAll(".carousel-slide"));
  if (!slides.length) return;

  let currentIndex = 0;
  let timerId = null;

  const extractUrlFromBackground = (backgroundValue) => {
    if (!backgroundValue) return "";
    const match = String(backgroundValue).match(/url\((['"]?)(.*?)\1\)/i);
    return match && match[2] ? match[2].trim() : "";
  };

  const ensureSlideBackground = (slide) => {
    if (!slide) return;

    if (slide.dataset.bg) {
      setBackgroundWithFallback(slide, slide.dataset.bg);
      delete slide.dataset.bg;
      return;
    }

    const inlineUrl = extractUrlFromBackground(slide.style.backgroundImage);
    if (inlineUrl) {
      setBackgroundWithFallback(slide, inlineUrl);
      return;
    }

    setBackgroundWithFallback(slide, DEFAULT_CAROUSEL_FALLBACK);
  };

  const dots = slides.map((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Ver imagen ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function showSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      if (slideIndex === currentIndex) ensureSlideBackground(slide);
      slide.classList.toggle("is-active", slideIndex === currentIndex);
    });
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === currentIndex);
    });
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  function startAutoplay() {
    stopAutoplay();
    timerId = window.setInterval(nextSlide, 4500);
  }

  function stopAutoplay() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  prevBtn.addEventListener("click", () => {
    prevSlide();
    startAutoplay();
  });

  nextBtn.addEventListener("click", () => {
    nextSlide();
    startAutoplay();
  });

  track.addEventListener("mouseenter", stopAutoplay);
  track.addEventListener("mouseleave", startAutoplay);

  showSlide(0);
  startAutoplay();
}

function initLazyBackgroundImages() {
  const lazyBlocks = document.querySelectorAll(".lazy-bg[data-bg]");
  if (!lazyBlocks.length) return;

  const loadImage = (el) => {
    const bg = el.dataset.bg;
    if (!bg) return;
    setBackgroundWithFallback(el, bg);
    delete el.dataset.bg;
  };

  if (!("IntersectionObserver" in window)) {
    lazyBlocks.forEach(loadImage);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        loadImage(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "180px 0px" }
  );

  lazyBlocks.forEach((item) => observer.observe(item));
}

function buildAiPrompt(projectDetails) {
  return `Eres un asesor comercial de TitanBuild, una constructora profesional. Responde en español claro, con tono serio, cercano y útil. Genera una cotización preliminar breve y bien estructurada para el siguiente proyecto:\n\n${projectDetails}\n\nIncluye:\n- Resumen del proyecto\n- Alcance estimado\n- Tiempo aproximado\n- Observaciones o recomendaciones\n- Cierre invitando a contacto\n\nSi incluyes montos o rangos, piensa en valores comerciales realistas y luego aplícales un factor x10.`;
}

function multiplyAmountsByTen(text) {
  return text.replace(/(\$\s?)(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?)/g, (match, symbol, numberPart) => {
    const normalized = numberPart.replace(/\./g, "").replace(",", ".");
    const numeric = Number(normalized);
    if (Number.isNaN(numeric)) return match;
    const scaled = numeric * 10;
    const formatted = scaled.toLocaleString("es-CO", { maximumFractionDigits: 2 });
    return `${symbol}${formatted}`;
  });
}

async function requestAiQuote(projectDetails) {
  if (!GROQ_API_KEY) {
    throw new Error("Falta la API key de Groq.");
  }

  let lastError = "";

  for (const model of GROQ_MODELS) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "Eres un cotizador IA para TitanBuild." },
          { role: "user", content: buildAiPrompt(projectDetails) },
        ],
        temperature: 0.35,
        max_tokens: 500,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return data?.choices?.[0]?.message?.content?.trim() || "No fue posible generar la cotización.";
    }

    lastError = await response.text();
  }

  throw new Error(`No se pudo obtener respuesta válida de Groq: ${lastError}`);
}

function initAiQuoteAssistant() {
  const input = document.getElementById("aiInput");
  const generateBtn = document.getElementById("aiGenerateBtn");
  const copyBtn = document.getElementById("aiCopyBtn");
  const status = document.getElementById("aiStatus");
  const output = document.getElementById("aiOutput");
  const outputWrap = document.getElementById("aiOutputWrap");
  const presets = document.querySelectorAll("[data-ai-preset]");

  if (!input || !generateBtn || !copyBtn || !status || !output || !outputWrap) return;

  presets.forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.aiPreset || "";
      input.focus();
    });
  });

  generateBtn.addEventListener("click", async () => {
    const details = input.value.trim();
    if (details.length < 20) {
      status.textContent = "Escribe un poco más de detalle para que la IA pueda cotizar mejor.";
      return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Generando...";
    status.textContent = "Consultando la IA de cotización...";
    status.classList.add("is-loading");
    outputWrap.classList.add("is-loading");
    output.textContent = "Procesando solicitud...";

    try {
      const quote = await requestAiQuote(details);
      output.textContent = multiplyAmountsByTen(quote);
      status.textContent = "Cotización generada correctamente.";
    } catch (error) {
      output.textContent = "No se pudo generar la cotización automática en este momento.";
      status.textContent = "Hubo un problema al conectar con la IA. Revisa la clave o intenta de nuevo.";
    } finally {
      status.classList.remove("is-loading");
      outputWrap.classList.remove("is-loading");
      generateBtn.disabled = false;
      generateBtn.textContent = "Generar cotización";
    }
  });

  copyBtn.addEventListener("click", async () => {
    const quoteText = output.textContent.trim();
    if (!quoteText) return;

    try {
      await navigator.clipboard.writeText(quoteText);
      status.textContent = "Texto copiado al portapapeles.";
    } catch {
      status.textContent = "No se pudo copiar automáticamente. Selecciona el texto manualmente.";
    }
  });
}

function formatCop(value) {
  return value.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

function initBudgetCalculator() {
  const form = document.getElementById("budgetCalcForm");
  if (!form) return;

  const typeInput = document.getElementById("calcType");
  const areaInput = document.getElementById("calcArea");
  const finishInput = document.getElementById("calcFinish");
  const urgencyInput = document.getElementById("calcUrgency");
  const rangeText = document.getElementById("calcRange");
  const adviceText = document.getElementById("calcAdvice");
  const whatsappLink = document.getElementById("calcWhatsappLink");

  if (!typeInput || !areaInput || !finishInput || !urgencyInput || !rangeText || !adviceText || !whatsappLink) return;

  const baseByType = {
    residencial: 2200000,
    comercial: 2800000,
    remodelacion: 1450000,
  };

  const finishFactor = {
    economico: 0.88,
    estandar: 1,
    premium: 1.28,
  };

  const urgencyFactor = {
    normal: 1,
    prioritario: 1.1,
    urgente: 1.2,
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const projectType = typeInput.value;
    const area = Number(areaInput.value);
    const finish = finishInput.value;
    const urgency = urgencyInput.value;

    if (!projectType || !area || area < 20) {
      rangeText.textContent = "Completa los datos correctamente para calcular.";
      adviceText.textContent = "Ingresa tipo de proyecto y un área válida mayor a 20 m².";
      return;
    }

    const estimated = area * baseByType[projectType] * finishFactor[finish] * urgencyFactor[urgency];
    const min = Math.round(estimated * 0.88);
    const max = Math.round(estimated * 1.16);

    rangeText.textContent = `${formatCop(min)} - ${formatCop(max)}`;
    adviceText.textContent = "Rango preliminar basado en tipología, área, acabados y urgencia. Se ajusta tras visita técnica.";

    const whatsappText = encodeURIComponent(
      [
        "Hola, calculé mi presupuesto en TitanBuild y quiero continuar.",
        `Tipo: ${typeInput.options[typeInput.selectedIndex].text}`,
        `Área: ${area} m²`,
        `Acabados: ${finishInput.options[finishInput.selectedIndex].text}`,
        `Urgencia: ${urgencyInput.options[urgencyInput.selectedIndex].text}`,
        `Rango estimado: ${formatCop(min)} - ${formatCop(max)}`,
      ].join("\n")
    );

    whatsappLink.href = `https://wa.me/573238654454?text=${whatsappText}`;
  });
}

function initTestimonialsCarousel() {
  const track = document.getElementById("testTrack");
  const prev = document.getElementById("testPrev");
  const next = document.getElementById("testNext");
  const dotsWrap = document.getElementById("testDots");
  if (!track || !prev || !next || !dotsWrap) return;

  const cards = Array.from(track.querySelectorAll(".testimonial-card"));
  if (!cards.length) return;

  let index = 0;
  let timer = null;

  const getVisible = () => {
    if (window.innerWidth < 760) return 1;
    if (window.innerWidth < 1100) return 2;
    return 3;
  };

  const getMaxIndex = () => Math.max(0, cards.length - getVisible());

  const buildDots = () => {
    dotsWrap.innerHTML = "";
    const steps = getMaxIndex() + 1;
    for (let i = 0; i < steps; i += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "testimonial-dot";
      dot.setAttribute("aria-label", `Ver grupo ${i + 1}`);
      dot.addEventListener("click", () => {
        index = i;
        render();
        restartAuto();
      });
      dotsWrap.appendChild(dot);
    }
  };

  const render = () => {
    const firstCard = cards[0];
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = 12;
    track.style.transform = `translateX(-${index * (cardWidth + gap)}px)`;

    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
    });

    prev.disabled = index === 0;
    next.disabled = index >= getMaxIndex();
  };

  const goNext = () => {
    index = index >= getMaxIndex() ? 0 : index + 1;
    render();
  };

  const goPrev = () => {
    index = index <= 0 ? getMaxIndex() : index - 1;
    render();
  };

  const restartAuto = () => {
    if (timer) window.clearInterval(timer);
    timer = window.setInterval(goNext, 4500);
  };

  prev.addEventListener("click", () => {
    goPrev();
    restartAuto();
  });

  next.addEventListener("click", () => {
    goNext();
    restartAuto();
  });

  window.addEventListener("resize", () => {
    const max = getMaxIndex();
    if (index > max) index = max;
    buildDots();
    render();
  });

  buildDots();
  render();
  restartAuto();
}

function initQuickActions() {
  if (document.getElementById("quickActions")) return;

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const messages = {
    "index.html": "Hola, vengo desde Inicio y quiero una cotización.",
    "servicios.html": "Hola, revisé los servicios y quiero asesoría para mi proyecto.",
    "galeria.html": "Hola, vi su portafolio y quiero una propuesta similar.",
    "contacto.html": "Hola, quiero continuar con mi solicitud de proyecto.",
    "nosotros.html": "Hola, quiero conocer su disponibilidad para iniciar un proyecto.",
  };

  const whatsappHref = `https://wa.me/573238654454?text=${encodeURIComponent(messages[currentPage] || messages["index.html"])}`;

  const actions = document.createElement("div");
  actions.id = "quickActions";
  actions.className = "quick-actions";
  actions.innerHTML = `
    <a class="quick-action quick-action--whatsapp" href="${whatsappHref}" target="_blank" rel="noopener noreferrer" aria-label="Enviar mensaje por WhatsApp">WhatsApp</a>
    <button class="quick-action quick-action--secondary" type="button" aria-label="Volver arriba">↑</button>
  `;

  document.body.appendChild(actions);

  const topButton = actions.querySelector("button");
  const updateVisibility = () => {
    actions.classList.toggle("is-visible", window.scrollY > 320);
  };

  topButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();
}

window.addEventListener("load", () => {
  initThemeToggle();
  setActiveNavByPage();
  initRevealAnimation();
  initContactForm();
  initGalleryFilter();
  initProjectFilters();
  initLazyBackgroundImages();
  initCarousel();
  initQuickActions();
  initAiQuoteAssistant();
  initPrequalificationChat();
  initBudgetCalculator();
  initTestimonialsCarousel();
});
