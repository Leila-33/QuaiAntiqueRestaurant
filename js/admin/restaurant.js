
const amOpeningInput = document.getElementById("amOpeningInput");
const pmOpeningInput = document.getElementById("pmOpeningInput");
const NbConvivesInput = document.getElementById("NbConvivesInput");
window.AppData.NbFeedback = document.getElementById("NbConvivesFeedback");
const btnEnregistrer = document.getElementById("btnEnregistrer");
const adminForm = document.getElementById("adminForm");
window.AppData.passwordFeedback = document.getElementById("passwordFeedback");
[amOpeningInput, pmOpeningInput, NbConvivesInput].forEach(input => { input.addEventListener("input", validateAdminForm); });
btnEnregistrer.addEventListener("click", async () => await window.AppData.withLoader(async () => await editRestaurant()));
btnEnregistrer.disabled = true;

async function initInfos() {
    await window.AppData.withLoader(async () => {
        await getInfosRestaurant();
    })
}
initInfos();
function validateAdminForm() {
    const amOpeningOk = window.AppData.validateRequired(amOpeningInput);
    const pmOpeningOk = window.AppData.validateRequired(pmOpeningInput);
    const NbConvivesOk = window.AppData.validateNbPositif(NbConvivesInput, "nombre maximum de convives");
    btnEnregistrer.disabled = !(amOpeningOk && pmOpeningOk && NbConvivesOk);
}



async function editRestaurant() {
    let dataForm = new FormData(adminForm);
    const amOpening = dataForm.get("amOpening");
    const pmOpening = dataForm.get("pmOpening");
    const amClosing = addTwoHours(amOpening);
    const pmClosing= addTwoHours(pmOpening);
    let body = {
        "amOpeningTime": [amOpening, amClosing],
        "pmOpeningTime": [pmOpening, pmClosing],
        "maxGuest": Number(dataForm.get("NbConvives")),
    };
    const result = await window.AppData.apiFetch("restaurant/1", "PUT", body)
    if (!result.ok) {
        console.error("Erreur lors de la mise à jour du restaurant.", result.message);
        window.AppData.showToast(`Erreur lors de la mise à jour du restaurant: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast("Restaurant mis à jour avec succès.", "success");
[amOpeningInput, pmOpeningInput, NbConvivesInput].forEach(input => {input.value ="";input.classList.remove("is-valid");});
    btnEnregistrer.disabled = true;

}

function addTwoHours(timeStr){
    const [hours, minutes]=timeStr.split(":").map(Number);
    const newHours = (hours+2)%24;
    return `${newHours.toString().padStart(2,"0")}:${minutes.toString().padStart(2,"0")}`;
}



async function getInfosRestaurant(){
    const result = await window.AppData.apiFetch("restaurant/1", "GET", null, false);
    if (!result.ok) {
        console.error("Impossible de récupérer les informations du restaurant.", result.message);
        return null;
    }
    amOpeningInput.value = result.data.amOpeningTime[0];
    pmOpeningInput.value = result.data.pmOpeningTime[0];
    NbConvivesInput.value = result.data.maxGuest;
}