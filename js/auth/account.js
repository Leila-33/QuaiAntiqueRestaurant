//Implémenter le JS de ma page
const inputNom = document.getElementById("NomInput");
const inputPrenom = document.getElementById("PrenomInput");
const inputNbConvives = document.getElementById("NbConvivesInput");
const btnValidation = document.getElementById("btn-validation-modification");
const formModification = document.getElementById("formModification");
const btnDelete =  document.getElementById("btnDelete");

const deleteModal = new bootstrap.Modal('#DeleteModal');
btnConfirmDelete.addEventListener("click", async () => { await window.AppData.withLoader(async () => { await deleteAccount(); deleteModal.hide(); }) });

//Function permettant de valider tout le formulaire
function validateForm(){
    const nomOk = window.AppData.validateRequired(inputNom);
    const prenomOk = window.AppData.validateRequired(inputPrenom);
    const nbConvivesOk = (inputNbConvives.value.trim()=="") || window.AppData.validateNbPositif(inputNbConvives, "nombre maximum de convives");
    btnValidation.disabled=!(nomOk && prenomOk && nbConvivesOk);
}



[inputNom, inputPrenom, inputNbConvives].forEach(input => {input.addEventListener("input", () => validateForm());});
btnValidation.addEventListener("click", async () => await window.AppData.withLoader(() => updateInfos()));
btnValidation.disabled = true;

// Fonction permettant d'inscrire un utilisateur
async function updateInfos() {
  let dataForm = new FormData(formModification);
  let body = {
      "firstName": dataForm.get("Nom"),
      "lastName":  dataForm.get("Prenom"),
      "allergy":  dataForm.get("Allergies"),
      "guestNumber":  Number(dataForm.get("NbConvives"))
  };
  const result = await window.AppData.apiFetch("edit", "PUT", body);
  if (!result.ok) {
    console.error(`Erreur lors de la mise à jour: ${result.message.toLowerCase()}`);
    window.AppData.showToast(`Erreur de la mise à jour: ${result.message.toLowerCase()}`, "danger");
    return null;
  }
    window.AppData.showToast("Restaurant mis à jour avec succès.", "success");
}

async function deleteAccount() {
    const result = await window.AppData.apiFetch(`delete`, "DELETE");
    if (!result.ok) {
        console.error('Erreur lors de la suppression.', result.message);
        window.AppData.showToast(`Erreur lors de la suppression: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast(`Compte supprimé avec succès.`, "success");
  setTimeout(() => { document.location.href = "/signin"; }, 1500);

}