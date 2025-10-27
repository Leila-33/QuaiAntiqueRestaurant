let selectedImage;
let galerieImage = document.getElementById('allImages');
const inputTitre = document.getElementById('NamePhotoInput');
const inputPhoto = document.getElementById("ImageInput");
const photoFeedback = document.getElementById('photoFeedback');
const btnEnregistrer = document.getElementById('btnEnregistrer');
const btnAjouter = document.getElementById('btnAjouter');
btnAjouter.addEventListener('click', () => {selectedImage = btnAjouter.getAttribute('data-id');});
const photoForm = document.getElementById('photoForm');
const EditionPhotoModal = new bootstrap.Modal('#EditionPhotoModal');
const DeletePhotoModal = new bootstrap.Modal('#DeletePhotoModal');
inputPhoto.addEventListener("change", () => {validateFormPhoto()});
inputTitre.addEventListener("input", () => {validateFormPhoto()});
btnEnregistrer.addEventListener("click", async () => { await window.AppData.withLoader(async () => {await updateImage(); EditionPhotoModal.hide();}) });
btnEnregistrer.disabled = true;
const btnSupprimer = document.getElementById('btnSupprimer');
btnSupprimer.addEventListener("click", async () => { await window.AppData.withLoader(async () => {await deleteImage(); DeletePhotoModal.hide();}) });

function validateFormPhoto() {
    const titreOk = window.AppData.validateRequired(inputTitre);
    const PhotoOk =  validatePhoto(inputPhoto);
    btnEnregistrer.disabled = !(titreOk && PhotoOk);}

function validatePhoto(input) {
    const fileTypes = ["image/png", "image/jpeg"];
    const isValid = input.files.length>0 && fileTypes.includes(input.files[0].type);
    return window.AppData.setClass(isValid, input, photoFeedback, "Format d'image invalide.");
}

async function updateImage() {
    const id = selectedImage;
    const dataForm = new FormData(photoForm);
    let titre = dataForm.get("Titre");
    let photo = dataForm.get("Image");
    let b64Img = null;
    if (photo && photo.size > 0) {
        b64Img = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target.result.split(',')[1]);
            reader.readAsDataURL(photo);
        });
    }

    let body = {
        "titre": titre,
        "imageBase64": b64Img,
    };
    let result;
    if (id == 0){
         result = await window.AppData.apiFetch("picture", "POST", body);}
    else if (id>0)
         {result = await window.AppData.apiFetch(`picture/${id}`, "PUT", body);}
    else{
        console.error('ID de la photo invalide.');
        return;
    }    
    if (!result.ok) {
        console.error("Erreur lors de l'enregistrement de la photo.", result.message);
        window.AppData.showToast(`Erreur lors de l'enregistrement de la photo: ${result.message}`, "danger");
        return;
    }
    const action = id == 0 ? "ajoutée" : "mise à jour"
    window.AppData.showToast(`Photo ${action} avec succès.`, "success");
    [inputTitre, inputPhoto].forEach(input => {input.value =""; input.classList.remove("is-valid");});
    btnEnregistrer.disabled = true;
    await getImages();

}


async function getImages() {
    const result = await window.AppData.apiFetch("picture/all/1 ", "GET", null, false);
    if (!result.ok) {
        console.error("Impossible de récupérer les images du restaurant.", result.message);
        return null;
    }
     setImages(result.data);
}

function setImages(images){
galerieImage.innerHTML=""
images.forEach(image => {
    const imageHtml = getImage(image.titre, window.AppData.urlPhoto + image.slug, image.id);
    galerieImage.insertAdjacentHTML('beforeend', imageHtml);
});
document.querySelectorAll('.btn-delete, .btn-edit').forEach(btn=> {btn.addEventListener('click', () => {
    selectedImage = btn.dataset.id;
})});
document.querySelectorAll('.btn-delete').forEach(btn=> {btn.addEventListener('click', () => {
    const titre = btn.dataset.titre;
    const slug = btn.dataset.slug;
    const modalTitleSpan = document.querySelector('#DeletePhotoModal .modal-body .modal-title');
    const modalImg = document.querySelector('#DeletePhotoModal img');
    if (modalTitleSpan) modalTitleSpan.textContent = titre;
    if (modalImg) modalImg.src = slug;
});});

}
  


function getImage(titre, urlImage, id){
    titre = window.AppData.sanitizeHtml(titre);
    urlImage = window.AppData.sanitizeHtml(urlImage);
    return `<div class="col p-3">
    <div class="image-card1 text-white">
        <img src="${urlImage}" class="rounded w-100" alt="Titre"/>
            <p class="titre-image">${titre}</p>
            <div class="action-image-buttons" data-show="admin">
                <button type="button" class="btn btn-outline-light btn-edit" data-bs-toggle="modal" data-id="${id}" data-bs-target="#EditionPhotoModal"><i class="bi bi-pencil-square"></i></button>
                <button type="button" class="btn btn-outline-light btn-delete" data-bs-toggle="modal" data-id="${id}" data-titre="${titre}" data-slug="${urlImage}" data-bs-target="#DeletePhotoModal"><i class="bi bi-trash"></i></button>
            </div>
        </div>
    </div>`;
}

async function initImages() {
    await window.AppData.withLoader(async () => {
    await getImages();
    })
}
initImages();

// Supprimer une image
async function deleteImage() {
    const id = selectedImage;
    if (!id) {
        console.error('ID de l\'image invalide.');
        return;
    }
    const result = await window.AppData.apiFetch(`picture/${id}`, "DELETE");
    if (!result.ok) {
        console.error('Erreur lors de la suppression.', result.message);
        window.AppData.showToast(`Erreur lors de la suppression: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast(`Image supprimée avec succès.`, "success");
    await getImages();
    
}