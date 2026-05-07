const app = document.querySelector("[data-admin-app]");
const blocked = document.querySelector("[data-admin-blocked]");
const tableBody = document.querySelector("[data-services-table]");
const countLabel = document.querySelector("[data-services-count]");
const alertBox = document.querySelector("[data-alert]");
const formCard = document.querySelector("[data-form-card]");
const formTitle = document.querySelector("[data-form-title]");
const serviceForm = document.querySelector("[data-service-form]");
const newServiceButton = document.querySelector("[data-new-service]");
const cancelFormButton = document.querySelector("[data-cancel-form]");
const logoutButton = document.querySelector("[data-logout-button]");

let services = [];

const showAlert = (message, type = "error") => {
    alertBox.textContent = message;
    alertBox.classList.toggle("is-success", type === "success");
    alertBox.hidden = false;
};

const hideAlert = () => {
    alertBox.hidden = true;
    alertBox.textContent = "";
};

const formatPrice = (value) => {
    return Number(value).toLocaleString("es-ES", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

const escapeHtml = (value) => {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
};

const renderServices = () => {
    countLabel.textContent = `${services.length} servicios`;

    if (services.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7">No hay servicios.</td></tr>';
        return;
    }

    tableBody.innerHTML = services.map((service) => {
        const description = service.descripcion || "";
        const shortDescription = description.length > 54 ? `${description.slice(0, 54)}...` : description;
        const categoryLabel = service.tipoServicio === "peluqueria" ? "Peluqueria" : "Estetica";

        return `
            <tr>
                <td>${escapeHtml(service.id)}</td>
                <td>${escapeHtml(service.nombre)}</td>
                <td>${escapeHtml(shortDescription)}</td>
                <td>${formatPrice(service.precio)}</td>
                <td>${escapeHtml(service.duracion_minutos)} min</td>
                <td><span class="badge badge-${escapeHtml(service.tipoServicio)}">${categoryLabel}</span></td>
                <td>
                    <div class="row-actions">
                        <button class="btn btn-gray" type="button" data-edit-service="${service.id}">Editar</button>
                        <button class="btn btn-red" type="button" data-delete-service="${service.id}">Borrar</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
};

const loadServices = async () => {
    const response = await fetch("php/obtener_servicios.php");
    services = await response.json();
    renderServices();
};

const openForm = (service = null) => {
    hideAlert();
    serviceForm.reset();
    formCard.hidden = false;
    const fields = serviceForm.elements;

    if (!service) {
        formTitle.textContent = "Anadir servicio";
        fields.id.value = "";
        return;
    }

    formTitle.textContent = "Editar servicio";
    fields.id.value = service.id;
    fields.nombre.value = service.nombre;
    fields.descripcion.value = service.descripcion || "";
    fields.precio.value = service.precio;
    fields.duracion_minutos.value = service.duracion_minutos;
    fields.tipoServicio.value = service.tipoServicio;
};

const closeForm = () => {
    formCard.hidden = true;
    serviceForm.reset();
};

const requestService = async (url, formData) => {
    const response = await fetch(url, {
        method: "POST",
        body: formData,
    });
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensaje || "No se pudo completar la accion.");
    }

    return result;
};

const verifyAdmin = async () => {
    const response = await fetch("php/sesion.php");
    const result = await response.json();
    return result.autenticado && result.usuario && result.usuario.rol === "admin";
};

newServiceButton.addEventListener("click", () => openForm());
cancelFormButton.addEventListener("click", closeForm);

serviceForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(serviceForm);
    const isEditing = Boolean(formData.get("id"));
    const url = isEditing ? "php/modificar_servicio.php" : "php/añadir_servicio.php";

    try {
        const result = await requestService(url, formData);
        showAlert(result.mensaje, "success");
        closeForm();
        await loadServices();
    } catch (error) {
        showAlert(error.message);
    }
});

tableBody.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-service]");
    const deleteButton = event.target.closest("[data-delete-service]");

    if (editButton) {
        const service = services.find((item) => item.id === editButton.dataset.editService);

        if (service) {
            openForm(service);
        }
    }

    if (deleteButton) {
        const service = services.find((item) => item.id === deleteButton.dataset.deleteService);

        if (!service || !confirm(`Seguro que quieres eliminar "${service.nombre}"?`)) {
            return;
        }

        const formData = new FormData();
        formData.append("id", service.id);

        try {
            const result = await requestService("php/borrar_servicio.php", formData);
            showAlert(result.mensaje, "success");
            await loadServices();
        } catch (error) {
            showAlert(error.message);
        }
    }
});

logoutButton.addEventListener("click", async () => {
    await fetch("php/cerrar_sesion.php", { method: "POST" });
    window.location.href = "index.html";
});

(async () => {
    try {
        const isAdmin = await verifyAdmin();

        if (!isAdmin) {
            blocked.hidden = false;
            return;
        }

        app.hidden = false;
        await loadServices();
    } catch (error) {
        blocked.hidden = false;
    }
})();
