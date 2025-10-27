const EditionMenuModal = new bootstrap.Modal('#EditionMenuModal');
const btnEnregistrerMenu = document.getElementById('btnEnregistrerMenu');
btnEnregistrerMenu.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await addMenu(); EditionMenuModal.hide(); }) });
btnEnregistrerMenu.disabled = true;
const titreMenuInput = document.getElementById('titreMenuInput');
const descriptionMenuInput = document.getElementById('descriptionMenuInput');
const prixMenuInput = document.getElementById('prixMenuInput');
window.AppData.NbFeedback = document.getElementById('NbFeedback');
const selectCategory = document.getElementById('selectCategory');
const menuForm = document.getElementById('menuForm');

selectCategory.addEventListener("change", () => validateMenuForm());
[titreMenuInput, descriptionMenuInput, prixMenuInput].forEach(input => {
    input.addEventListener("input", () => validateMenuForm());
});

const deleteMenuModal = new bootstrap.Modal('#deleteMenuModal');
const btnDeleteMenu = document.getElementById('btnDeleteMenu');
btnDeleteMenu.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await deleteMenu(); deleteMenuModal.hide(); }) });


menuContainer = document.getElementById('menuContainer');
const btnContainer = document.querySelector('.text-center.mb-3');

async function initCarte() {
    await window.AppData.withLoader(async () => {
        await getMenus();
        await getCategories();

    })
}
initCarte();



function validateMenuForm() {
    const titreOk = window.AppData.validateRequired(titreMenuInput);
    const descriptionOk = window.AppData.validateRequired(descriptionMenuInput);
    const prixOk = window.AppData.validateNbPositif(prixMenuInput, "prix");
    const categoryOk = validateCategory();
    btnEnregistrerMenu.disabled = !(titreOk && descriptionOk && prixOk && categoryOk);
}




function validateCategory() {
    return window.AppData.setClass(selectCategory.value, selectCategory);
}


async function addMenu() {
    const id = btnEnregistrerMenu.dataset.id;
    let dataForm = new FormData(menuForm);
    let selectedCategories = Array.from(document.querySelectorAll('#selectCategory option:checked')).map(opt => opt.value);
    let body = {
        "title": dataForm.get("Titre"),
        "description": dataForm.get("Description"),
        "price": Number(dataForm.get("Prix")),
        "category_ids" : selectedCategories
    };
    let result;
    if (id == 0) { result = await window.AppData.apiFetch("menu", "POST", body); }
    else if (id > 0) { result = await window.AppData.apiFetch(`menu/${id}`, "PUT", body); }
    else {
        console.error('ID du menu invalide.');
        return;
    }
    if (!result.ok) {
        console.error("Erreur lors de l'opération sur le menu.", result.message);
        window.AppData.showToast(`Erreur lors de l'opération sur le menu: ${result.message}`, "danger");
        return;
    }
    const action = id == 0 ? "ajouté" : "mis à jour"
    window.AppData.showToast(`Meny ${action} avec succès.`, "success");
    [titreMenuInput, descriptionMenuInput, prixMenuInput].forEach(input => { input.value = ""; input.classList.remove("is-valid"); });
    selectCategory.selectedIndex = -1;
    selectCategory.classList.remove("is-valid");
    btnEnregistrerMenu.disabled = true;
    getMenus();

}

function addMenuCard(menu)  {
            const menuCard = window.AppData.createEl("div", ['col']);
       const card = window.AppData.createEl("div", ["card", "image-card", "mb-3"]);
            const cardBody = window.AppData.createEl("div", ["card-body", "text-center", "shadow", "p-3", "bg-body-tertiary", "rounded"]);
            const cardTitle = window.AppData.createEl("h5", ["card-title", "fw-bold"], `${window.AppData.sanitizeHtml(menu.title)}`);
            const menuDescription = window.AppData.createEl("div", ["card-text"], `${window.AppData.sanitizeHtml(menu.description)}`);
            const menuPrice = window.AppData.createEl("div", ["card-text"], `${Number(menu.price)} €`);
            categoriesText = menu.categories.map(cat => window.AppData.sanitizeHtml(cat.title)).join(",");
            const categoriesDiv = window.AppData.createEl("div", ["card-text"], `Catégories : ${categoriesText}`);
            const actionDiv = window.AppData.createEl("div", ["action-image-buttons"]);
            const deleteIcon = window.AppData.createEl("i", ["bi", "bi-trash"]);
            const editIcon = window.AppData.createEl("i", ["bi", "bi-pencil-square"]);

            const btnSupprimer = window.AppData.makeButton(actionDiv, "", ['btn-sm', "btn-outline-primary", "me-2"], () => {
                const modalTitleSpan = document.querySelector('#deleteMenuModal .modal-body .modal-title');
                if (modalTitleSpan) modalTitleSpan.textContent = menu.title;
                btnDeleteMenu.dataset.id = menu['id'];
                deleteMenuModal.show();
            }); // Modale pour supprimer une catégorie
            btnSupprimer.setAttribute('title', "Supprimer");
            btnSupprimer.appendChild(deleteIcon);


            const btnModifier = window.AppData.makeButton(actionDiv, "", ['btn-sm', "btn-outline-danger", "me-2"], () => {
                btnEnregistrerMenu.dataset.id = menu['id'];
                EditionMenuModal.show();
            }); // Modale pour supprimer une catégorie
            btnModifier.setAttribute('title', "Modifier");
            btnModifier.appendChild(editIcon);
            [actionDiv, cardTitle, menuDescription, menuPrice, categoriesDiv].forEach(child => { cardBody.appendChild(child); });
             card.appendChild(cardBody);
            menuCard.appendChild(card);
            menuContainer.appendChild(menuCard);
        };





async function getMenus() {
    const result = await window.AppData.apiFetch("menu/all/1 ");
    if (!result.ok) {
        console.error("Impossible de récupérer les menus du restaurant.", result.message);
        window.AppData.showToast(`Impossible de récupérer les menus du restaurant: ${result.message}`, "danger");
        return ;
    }
    menuContainer.innerHTML="";
    const menus = result.data;
    menus.forEach(menu => addMenuCard(menu));
}


        

async function getCategories() {
    const result = await window.AppData.apiFetch("category/all ");
    if (!result.ok) {
        console.error("Impossible de récupérer les catégories du restaurant.", result.message);
        window.AppData.showToast(`Impossible de récupérer les catégories du restaurant: ${result.message}`, "danger");
        return ;
    }
    const select = document.getElementById("selectCategory");
    select.innerHTML="";
    result.data.forEach(cat => {select.add(new Option(cat.title, cat.id));
    });
}
/*
async function deletePlat() {
    const id = btnDeletePlat.dataset.id;
    if (!id) {
        console.error('ID du plat invalide.');
        return;
    }
    const result = await window.AppData.apiFetch(`food/${id}`, "DELETE");
    if (!result.ok) {
        console.error('Erreur lors de la suppression.', result.message);
        window.AppData.showToast(`Erreur lors de la suppression: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast(`Plat supprimé avec succès.`, "success");
    await getPlats();

}*/

async function deleteMenu() {
    const id = btnDeleteMenu.dataset.id;
    if (!id) {
        console.error('ID du plat invalide.');
        return;
    }
    const result = await window.AppData.apiFetch(`menu/${id}`, "DELETE");
    if (!result.ok) {
        console.error('Erreur lors de la suppression.', result.message);
        window.AppData.showToast(`Erreur lors de la suppression: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast(`Menu supprimé avec succès.`, "success");
    await getMenus();

}