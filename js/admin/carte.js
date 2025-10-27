const EditionPlatModal = new bootstrap.Modal('#EditionPlatModal');
const btnEnregistrerPlat = document.getElementById('btnEnregistrerPlat');
btnEnregistrerPlat.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await addPlat(); EditionPlatModal.hide(); }) });
btnEnregistrerPlat.disabled = true;
const titrePlatInput = document.getElementById('titrePlatInput');
const descriptionPlatInput = document.getElementById('descriptionPlatInput');
const prixPlatInput = document.getElementById('prixPlatInput');
window.AppData.NbFeedback = document.getElementById('NbFeedback');
const selectCategory = document.getElementById('selectCategory');
const platForm = document.getElementById('platForm');

selectCategory.addEventListener("change", () => validatePlatForm());
[titrePlatInput, descriptionPlatInput, prixPlatInput].forEach(input => {
    input.addEventListener("input", () => validatePlatForm());
});

const deletePlatModal = new bootstrap.Modal('#deletePlatModal');
const btnDeletePlat = document.getElementById('btnDeletePlat');
btnDeletePlat.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await deletePlat(); deletePlatModal.hide(); }) });

const btnAjouterCategory = document.getElementById('btnAjouterCategory');
const btnEnregistrerCategory = document.getElementById('btnEnregistrerCategory');
btnEnregistrerCategory.disabled = true;
btnEnregistrerCategory.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await addCategory(); EditionCategoryModal.hide(); }) });
btnAjouterCategory.addEventListener('click', () => { btnEnregistrerCategory.dataset.id = 0; });
const EditionCategoryModal = new bootstrap.Modal('#EditionCategoryModal');
const titreCategory = document.getElementById('NameCategoryInput');
titreCategory.addEventListener('input', () => { validateCategoryForm(); });

const deleteCategoryModal = new bootstrap.Modal('#DeleteCategoryModal');
const btnDeleteCategory = document.getElementById('btnDeleteCategory');
btnDeleteCategory.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await deleteCategory(); deleteCategoryModal.hide(); }) });
categoriesContainer = document.getElementById('categoriesContainer');
const btnContainer = document.querySelector('.text-center.mb-3');

async function initCarte() {
    await window.AppData.withLoader(async () => {
        await getCategories();
        await getPlats();
    })
}
initCarte();

function validateCategoryForm() {
    btnEnregistrerCategory.disabled = !(window.AppData.validateRequired(titreCategory));
}

function validatePlatForm() {
    const titreOk = window.AppData.validateRequired(titrePlatInput);
    const descriptionOk = window.AppData.validateRequired(descriptionPlatInput);
    const prixOk = window.AppData.validateNbPositif(prixPlatInput, "prix");
    const categoryOk = validateCategory();
    btnEnregistrerPlat.disabled = !(titreOk && descriptionOk && prixOk && categoryOk);
}

function validateCategory() {
    return window.AppData.setClass(selectCategory.value && selectCategory.value !== "-1", selectCategory);
}

async function addCategory() {
    const id = btnEnregistrerCategory.dataset.id;
    let dataForm = new FormData(categoryForm);
    let body = {
        "title": dataForm.get("Titre")
    };
    let result;
    if (id == 0) { result = await window.AppData.apiFetch("category", "POST", body) }
    else if (id > 0) { result = await window.AppData.apiFetch(`category/${id}`, "PUT", body) }
    else {
        console.error('ID de la catégorie invalide.');
        return;
    }
    if (!result.ok) {
        console.error("Erreur lors de l'opération sur la catégorie.", result.message);
        window.AppData.showToast(`Erreur lors de l'opération de la catégorie: ${result.message}`, "danger");
        return;
    }
    const action = id == 0 ? "ajoutée" : "mise à jour"
    window.AppData.showToast(`Catégorie ${action} avec succès.`, "success");
    titreCategory.value = "";
    titreCategory.classList.remove("is-valid");
    btnEnregistrerCategory.disabled = true;
    await getCategories();
    await getPlats()
}


async function getCategories() {
    const result = await window.AppData.apiFetch("category/all ");
    if (!result.ok) {
        console.error("Impossible de récupérer les catégories du restaurant.", result.message);
        window.AppData.showToast(`Impossible de récupérer les catégories du restaurant: ${result.message}`, "danger");
        return null;
    }
    setCategories(result.data);
}




function setCategories(categories) {
    categoriesContainer.innerHTML = "";
    //inputVehicules.innerHTML = "";
    let btnAjouterPlat = document.getElementById('btnAjouterPlat');
    if (categories.length > 0) {
        if (!btnAjouterPlat){
            btnAjouterPlat = window.AppData.makeButton(btnContainer, "Ajouter un plat", ["btn", "btn-primary"], () => {
            btnEnregistrerPlat.dataset.id = 0;
            EditionPlatModal.show();
        })
        btnAjouterPlat.id = "btnAjouterPlat";
    console.log(btnAjouterPlat);
    }

        btnAjouterPlat.style.display="inline-block";
    }else if (btnAjouterPlat){
        btnAjouterPlat.style.display = "none";
    }
        if (categories.length > 0) {
        categories.forEach(category => {
            selectCategory.add(new Option(category.title, category.id));
            const card = window.AppData.createEl("div", ["card", "image-card", "mb-3"]);
            const cardBody = window.AppData.createEl("div", ["card-body", "shadow", "p-3", "bg-body-tertiary", "rounded"]);
            const cardTitle = window.AppData.createEl("h5", ["text-center", "card-title"], category.title);
            const actionDiv = window.AppData.createEl("div", ["action-image-buttons"]);
            const deleteIcon = window.AppData.createEl("i", ["bi", "bi-trash"]);
            const editIcon = window.AppData.createEl("i", ["bi", "bi-pencil-square"]);

            const btnSupprimer = window.AppData.makeButton(actionDiv, "", [], () => {
                const modalTitleSpan = document.querySelector('#DeleteCategoryModal .modal-body .modal-title');
                if (modalTitleSpan) modalTitleSpan.textContent = category.title;
                btnDeleteCategory.dataset.id = category['id'];
                deleteCategoryModal.show();
            }); // Modale pour supprimer une catégorie
            btnSupprimer.setAttribute('title', "Supprimer");
            btnSupprimer.appendChild(deleteIcon);


            const btnModifier = window.AppData.makeButton(actionDiv, "", [], () => {
                btnEnregistrerCategory.dataset.id = category['id'];
                EditionCategoryModal.show();
            }); // Modale pour supprimer une catégorie
            btnModifier.setAttribute('title', "Modifier");
            btnModifier.appendChild(editIcon);
            const platsDiv = window.AppData.createEl("div", ["row", "row-cols-md-3"]);
            platsDiv.id = `plats-category-${category.id}`;
            [actionDiv, cardTitle, platsDiv].forEach(child => { cardBody.appendChild(child); });
            card.appendChild(cardBody);
            categoriesContainer.appendChild(card);
        });
    }
}


// Supprimer une image
async function deleteCategory() {
    const id = btnDeleteCategory.dataset.id;
    if (!id) {
        console.error('ID de la catégorie invalide.');
        return;
    }
    const result = await window.AppData.apiFetch(`category/${id}`, "DELETE");
    if (!result.ok) {
        console.error('Erreur lors de la suppression.', result.message);
        window.AppData.showToast(`Erreur lors de la suppression: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast(`Catégorie supprimée avec succès.`, "success");
    await getCategories();
    await getPlats()
}

async function addPlat() {
    const id = btnEnregistrerPlat.dataset.id;
    let dataForm = new FormData(platForm);
    let selectedCategories = Array.from(document.querySelectorAll('#selectCategory option:checked')).map(opt => opt.value);
    let body = {
        "title": dataForm.get("Titre"),
        "description": dataForm.get("Description"),
        "price": Number(dataForm.get("Prix")),
        "category_ids": selectedCategories,
    };
    let result;
    if (id == 0) { result = await window.AppData.apiFetch("food", "POST", body); }
    else if (id > 0) { result = await window.AppData.apiFetch(`food/${id}`, "PUT", body); }
    else {
        console.error('ID du plat invalide.');
        return;
    }
    if (!result.ok) {
        console.error("Erreur lors de l'opération sur le plat.", result.message);
        window.AppData.showToast(`Erreur lors de l'opération sur le plat: ${result.message}`, "danger");
        return;
    }
    const action = id == 0 ? "ajouté" : "mis à jour"
    window.AppData.showToast(`Plat ${action} avec succès.`, "success");
    [titrePlatInput, descriptionPlatInput, prixPlatInput].forEach(input => { input.value = ""; input.classList.remove("is-valid"); });
    selectCategory.selectedIndex = -1;
    selectCategory.classList.remove("is-valid");
    btnEnregistrerPlat.disabled = true;
    getPlats();

}

function addPlatToCategory(plat, category)  {
   const platsDiv = document.getElementById(`plats-category-${category}`);
    if (!platsDiv) {
        console.warn(`Aucune catégorie trouvée pour l'id ${category}`);
        return
    }
            const newDiv = window.AppData.createEl("div", ['col']);
       const card = window.AppData.createEl("div", ["card", "plat-card", "mb-3"]);
            const cardBody = window.AppData.createEl("div", ["card-body", "text-center", "shadow", "p-3", "bg-body-tertiary", "rounded"]);
            const cardTitle = window.AppData.createEl("h5", ["card-title", "fw-bold"], `${window.AppData.sanitizeHtml(plat.title)}`);
            const platDescription = window.AppData.createEl("div", ["card-text"], `${window.AppData.sanitizeHtml(plat.description)}`);
            const platPrice = window.AppData.createEl("div", ["card-text"], `${Number(plat.price)} €`);
            const actionDiv = window.AppData.createEl("div", ["action-image-buttons"]);
            const deleteIcon = window.AppData.createEl("i", ["bi", "bi-trash"]);
            const editIcon = window.AppData.createEl("i", ["bi", "bi-pencil-square"]);

            const btnSupprimer = window.AppData.makeButton(actionDiv, "", [], () => {
                const modalTitleSpan = document.querySelector('#deletePlatModal .modal-body .modal-title');
                if (modalTitleSpan) modalTitleSpan.textContent = plat.title;
                btnDeletePlat.dataset.id = plat['id'];
                deletePlatModal.show();
            }); // Modale pour supprimer une catégorie
            btnSupprimer.setAttribute('title', "Supprimer");
            btnSupprimer.appendChild(deleteIcon);


            const btnModifier = window.AppData.makeButton(actionDiv, "", [], () => {
                btnEnregistrerPlat.dataset.id = plat['id'];
                EditionPlatModal.show();
            }); // Modale pour supprimer une catégorie
            btnModifier.setAttribute('title', "Modifier");
            btnModifier.appendChild(editIcon);
            [actionDiv, cardTitle, platDescription, platPrice].forEach(child => { cardBody.appendChild(child); });
             card.appendChild(cardBody);
            newDiv.appendChild(card);
            platsDiv.appendChild(newDiv);
        };








        

async function getPlats() {
    const result = await window.AppData.apiFetch("food/all ");
    if (!result.ok) {
        console.error("Impossible de récupérer les plats du restaurant.", result.message);
        window.AppData.showToast(`Impossible de récupérer les plats du restaurant: ${result.message}`, "danger");
        return ;
    }
    document.querySelectorAll('[id^="plats-category-"]').forEach(div => div.innerHTML = "");
    const foods = result.data;
    foods.forEach(food => {
        const categories = food.category_ids;
        console.log(categories);
        categories.forEach(catId => addPlatToCategory(food, catId));

    });
}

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

}