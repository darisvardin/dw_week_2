document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("project-form");
  const projectListContainer = document.getElementById("project-list");

  let projects = JSON.parse(localStorage.getItem("projects")) || [];

  const fileInput = document.getElementById("projectImage");
  fileInput.addEventListener("change", function () {
    const file = fileInput.files[0];
    const previewImg = document.getElementById("imagePreview");
    const previewContainer = document.getElementById("imagePreviewContainer");

    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = function (e) {
        previewImg.src = e.target.result;
        previewContainer.style.display = "block";
      };
      reader.readAsDataURL(file);
    } else {
      previewImg.src = "";
      previewContainer.style.display = "none";
    }
  });

  // HOF
  function createProjectCard(project) {
    const startDateYear = new Date(project.startDate).getFullYear();
    const endDateYear = new Date(project.endDate).getFullYear();
    const dateRange =
      startDateYear === endDateYear
        ? startDateYear
        : `${startDateYear} - ${endDateYear}`;
    return `
      <div class="col-md-4 mb-4">
        <div class="card h-100 shadow-sm">
          ${
            project.imageData
              ? `<img src="${project.imageData}" class="card-img-top" alt="Project Image">`
              : `<div class="card-img-top d-flex align-items-center justify-content-center text-muted" style="height:180px; background-color:#f0f0f0;">No Image</div>`
          }
          <div class="card-body">
            <h5 class="card-title">${project.name}</h5>
            <h6 class="card-subtitle mb-2 text-muted">${dateRange}</h6>
            <p class="card-text">${project.description.substring(0, 80)}...</p>
            <div class="card-actions-bottom">
              <a class="btn btn-sm btn-dark p-2" href="detail.html?id=${
                project.id
              }">Detail</a>
              <button class="btn btn-sm btn-danger p-2 delete-btn" data-id="${
                project.id
              }">DELETE</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // HOF: Filter project berdasarkan callback
  function filterProjects(callback) {
    return projects.filter(callback);
  }

  // HOF: Render projects dengan map dan filter
  function renderProjects(filterCallback) {
    projectListContainer.innerHTML = "";

    let displayProjects =
      typeof filterCallback === "function"
        ? filterProjects(filterCallback)
        : projects;

    if (displayProjects.length === 0) {
      projectListContainer.innerHTML =
        '<p class="text-center text-muted col-12">Belum ada proyek ditambahkan.</p>';
      localStorage.removeItem("projects");
      return;
    }

    // Map
    const cardsHTML = displayProjects.map(createProjectCard).join("");
    projectListContainer.innerHTML = cardsHTML;
    localStorage.setItem("projects", JSON.stringify(projects));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const projectName = document.getElementById("projectName").value.trim();
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const description = document.getElementById("description").value.trim();

    const technologies = Array.from(
      document.querySelectorAll(".tech-checkboxes input:checked")
    ).map((cb) => cb.value);

    const fileInput = document.getElementById("projectImage");
    let imageData = "";

    if (fileInput.files && fileInput.files[0]) {
      const file = fileInput.files[0];
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();

        reader.onload = function (ev) {
          imageData = ev.target.result;
          saveProject(
            projectName,
            startDate,
            endDate,
            description,
            technologies,
            imageData
          );
        };
        reader.readAsDataURL(file);
        return;
      }
    }

    saveProject(
      projectName,
      startDate,
      endDate,
      description,
      technologies,
      imageData
    );

    function saveProject(name, start, end, desc, tech, imgData) {
      if (!name || !start || !end || !desc || tech.length === 0) {
        alert("Semua field wajib diisi dan pilih minimal satu teknologi!");
        return;
      }

      const newProject = {
        id: Date.now(),
        name: name,
        startDate: start,
        endDate: end,
        description: desc,
        technologies: tech,
        imageData: imgData,
      };

      projects.push(newProject);
      renderProjects(); // render tanpa filter
      form.reset();
      document.getElementById("imagePreviewContainer").style.display = "none";
    }
  });

  projectListContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-btn")) {
      const projectId = parseInt(e.target.dataset.id);

      projects = projects.filter((p) => p.id !== projectId);

      renderProjects(); // render tanpa filter
    }
  });

  // Contoh penggunaan filter dan callback:
  // renderProjects((project) => project.technologies.includes("React Js")); // hanya tampilkan project React Js
  renderProjects();
});
