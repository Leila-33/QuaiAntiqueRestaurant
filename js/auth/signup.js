//Implémenter le JS de ma page
inputNom = document.getElementById("NomInput");
inputPrenom = document.getElementById("PrenomInput");
inputEmail = document.getElementById("EmailInput");
window.AppData.emailFeedback = document.getElementById("emailFeedback");
inputPassword = document.getElementById("PasswordInput");
window.AppData.passwordFeedback = document.getElementById("passwordFeedback");
inputValidationPassword = document.getElementById("ValidatePasswordInput");
window.AppData.passwordConfirmationFeedback = document.getElementById("passwordConfirmationFeedback");
const btnValidation = document.getElementById("btn-validation-inscription");
const formInscription = document.getElementById("formulaireInscription");



//Function permettant de valider tout le formulaire
function validateForm(){
    const nomOk = window.AppData.validateRequired(inputNom);
    const prenomOk = window.AppData.validateRequired(inputPrenom);
    const mailOk = window.AppData.validateMail(inputEmail);
    const passwordOk = window.AppData.validatePassword(inputPassword);
    const passwordConfirmOk = window.AppData.validateConfirmationPassword(inputPassword, inputValidationPassword)
    btnValidation.disabled=!(nomOk && prenomOk && mailOk && passwordOk && passwordConfirmOk);
}



[inputNom, inputPrenom,  inputEmail, inputPassword, inputValidationPassword].forEach(input => {
  input.addEventListener("input", () => validateForm());
});
btnValidation.addEventListener("click", async () => await window.AppData.withLoader(() => InscrireUtilisateur()));
btnValidation.disabled = true;

// Fonction permettant d'inscrire un utilisateur
async function InscrireUtilisateur() {
  let dataForm = new FormData(formInscription);
  let body = {
      "firstName": dataForm.get("Nom"),
      "lastName":  dataForm.get("Prenom"),
      "email":  dataForm.get("Email"),
      "password":  dataForm.get("mdp")
  };
  const result = await window.AppData.apiFetch("registration", "POST", body, false);
  if (!result.ok) {
    console.error(`Erreur lors de l'inscription: ${result.message.toLowerCase()}`);
    window.AppData.showToast(`Erreur lors de l'inscription: ${result.message.toLowerCase()}`, "danger");
    return null;
  }
  window.AppData.showToast(`Bravo ${dataForm.get("Prenom")}, vous êtes maintenant inscrit, vous pouvez vous connecter.`, "success");
  setTimeout(() => { document.location.href = "/signin"; }, 1500);
}


