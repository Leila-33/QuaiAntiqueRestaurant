const signoutBtn = document.getElementById("signout-btn");
signoutBtn.addEventListener("click", signout); 
const loader = document.getElementById('loader');
window.AppData = window.AppData || {};
window.AppData.urlPhoto = 'https://127.0.0.1:8000/';
window.AppData.apiUrl = "https://127.0.0.1:8000/api/";
window.AppData.tokenCookieName = "accesstoken";
window.AppData.RoleCookieName = "role";
window.AppData.getRole = function(){
    return getCookie(window.AppData.RoleCookieName);
}
window.AppData.setToken = function (token){
    window.AppData.setCookie(window.AppData.tokenCookieName, token, 7);
}

function getToken(){
    return getCookie(window.AppData.tokenCookieName);
}


window.AppData.setCookie = function (name, value, days) {
    var expires = "";
    if (days) {
        let date = new Date();
        date.setTime(date.getTime() + (days*24*60*60*1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

function getCookie(name) {
    var nameEQ = name + "=";
    var ca = document.cookie.split(';');
    for (var i = 0; i < ca.length; i++) {
        var c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}


function eraseCookie(name) {   
    document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}
window.AppData.isConnected = function () {
    if(getToken() == null || getToken == undefined){
        return false;
    }
    else{
        return true;
    }
}

function signout(){
    eraseCookie(window.AppData.tokenCookieName);
    eraseCookie("roleCookieName");
    window.location.reload();
}

window.AppData.showAndHideElementsForRoles = function () {
    const userConnected = window.AppData.isConnected();
    const role = window.AppData.getRole();
    console.log(role);

    let allElementsToEdit = document.querySelectorAll('[data-show]');

    allElementsToEdit.forEach(element =>{
        switch(element.dataset.show){
            case 'disconnected': 
                if(userConnected){
                    element.classList.add("d-none");
                }
                break;
            case 'connected': 
                if(!userConnected){
                    element.classList.add("d-none");
                }
                break;
            case 'admin': 
                if(!userConnected || role != "ROLE_ADMIN"){
                    element.classList.add("d-none");
                }
                break;
            case 'client': 
                if(!userConnected || role != "ROLE_USER"){
                    element.classList.add("d-none");
                }
                break;
        }
    })
}
window.AppData.sanitizeHtml = function (text){
    // Créez un élément HTML temporaire de type "div"
    const tempHtml = document.createElement('div');
    
    // Affectez le texte reçu en tant que contenu texte de l'élément "tempHtml"
    tempHtml.textContent = text;
    
    // Utilisez .innerHTML pour récupérer le contenu de "tempHtml"
    // Cela va "neutraliser" ou "échapper" tout code HTML potentiellement malveillant
    return tempHtml.innerHTML;
}


// Applique la classe "is-valid" et supprime la classe "is-invalid" si la condition est vraie sinon l'inverse si la condition est fausse.
window.AppData.setClass = function (condition, input, feedbackElement = null, message = "") {
    input.classList.toggle("is-valid", condition);
    input.classList.toggle("is-invalid", !condition);
    if (feedbackElement) {
        feedbackElement.textContent = condition ? "" : message;
    }
    return condition;
}
// Vérifie que le champ n'est pas vide.
window.AppData.validateRequired = function (input) {
    return window.AppData.setClass(input.value != '', input);
}
window.AppData.validateNbPositif = function (input, nomInput, nbMax=null) {
    const value = input.value.trim()
    if (!value) {
        return window.AppData.setClass(false, input, window.AppData.NbFeedback, `Le ${nomInput} est requis.`);
    }
    if (nbMax){
    return window.AppData.setClass(input.value <= nbMax, input, window.AppData.NbFeedback, `Le ${nomInput} doit être inférieur à ${nbMax}.`);
    }
    return window.AppData.setClass(input.value >0, input, window.AppData.NbFeedback, `Le ${nomInput} doit être un nombre positif.`);
    
}

// Vérifie qu'une date est valide par rapport à un comparateur fourni.
window.AppData.validateDate = function (input, feedback, message, comparator) {
    if (!input.value.trim()) {
        return window.AppData.setClass(false, input, feedback, "Veuillez saisir une date.");
    }
    return window.AppData.setClass(comparator(new Date(input.value).setHours(0, 0, 0, 0), new Date().setHours(0, 0, 0, 0)), input, feedback, message);
}
// Fonction vérifiant que la saisie est au format email.
window.AppData.validateMail = function (input) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mailUser = input.value;
    if (!mailUser.trim()) {
        return window.AppData.setClass(false, input, window.AppData.emailFeedback, "L'adresse e-mail est requise.");
    }
    const isValid = mailUser.match(emailRegex);
    return window.AppData.setClass(isValid, input, window.AppData.emailFeedback, "L'adresse e-mail n'est pas au bon format.");
}

// Fonction vérifiant que la saisie est un mot de passe sécurisé.
window.AppData.validatePassword = function (input) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[A-Za-z\d\W_]{12,}$/;
    const passwordUser = input.value;
    if (!passwordUser.trim()) {
        return window.AppData.setClass(false, input, window.AppData.passwordFeedback, "Le mot de passe est requis.");
    }
    const isStrong = passwordUser.match(passwordRegex);
    return window.AppData.setClass(isStrong, input, window.AppData.passwordFeedback, "Le mot de passe doit contenir au moins 12 caractères dont au moins une majuscule, une minuscule, un chiffre et un caractère spécial.");
}

// Fonction vérifiant que les deux saisies sont identiques.
window.AppData.validateConfirmationPassword = function (inputPwd, inputConfirmPwd) {
    if (!inputConfirmPwd.value.trim()) {
        return window.AppData.setClass(false, inputConfirmPwd, window.AppData.passwordConfirmationFeedback, "");
    }
    const isMatch = inputPwd.value == inputConfirmPwd.value;
    return window.AppData.setClass(isMatch, inputConfirmPwd, window.AppData.passwordConfirmationFeedback, "La confirmation n'est pas identique au mot de passe.");
}


// Retourne toutes les informations utilisateurs
window.AppData.getInfosUser = async function () {
    const result = await window.AppData.apiFetch("me");
    if (!result.ok) {
        console.error("Impossible de récupérer les informations utilisateur.", result.message);
        return null;
    }
    return result.data;
}
window.AppData.createEl = function (tag, classes = [], text = "") {
    const el = document.createElement(tag);
    if (classes.length) { el.classList.add(...classes); }
    if (text) { el.textContent = text; }
    return el;
}
// Créer un bouton
window.AppData.makeButton = function (container, label, classes, onClick) {
    const btn = window.AppData.createEl("button", ["btn", ...classes], label);
    if (container) {
        container.appendChild(btn);
    } else (console.warn('Container non défini.'))
    btn.onclick = onClick;
    return btn;
}
window.AppData.apiFetch = async function (endpoint, method = "GET", body = null, auth = true) {
    const headers = { "Content-Type": "application/json" };
    if (auth) headers["X-AUTH-TOKEN"] = getToken();

    const requestOptions = { method, headers };
    if (body) requestOptions.body = JSON.stringify(body);
    try {
        const response = await fetch(window.AppData.apiUrl + endpoint, requestOptions);
        let data = null;
        try {
            data = await response.json();
        } catch (jsonError) {
            data = null;
        }
        if (!response.ok) {
            let serverMsg = null;
            if (data) {

                if (data.error) {
                    serverMsg = data.error;
                }
                else if (data.errors) {
                    serverMsg = Object.entries(data.errors).map(([field, msg]) => `${field}: ${msg}`).join("\n");
                    serverMsg = serverMsg.replace(/\s*\(code .*?\)$/, '').trim();
                }
            }
            console.error(`Erreur ${response.status} lors de l'appel à ${endpoint}.`, serverMsg || data);
            return { ok: false, message: serverMsg || "Erreur serveur", data };
        }
        return { ok: true, data: response.status === 204 ? true : data };

    } catch (error) {
        console.error(`Erreur lors de l'appel à ${endpoint}.`, error);
        return { ok: false, message: "Erreur réseau ou serveur inaccessible", error };
    }
}


function showLoader() {
    loader.classList.remove('d-none');
}
function hideLoader() {
    loader.classList.add('d-none');
}
window.AppData.withLoader = async function (asyncFunc) {
    showLoader();
    document.getElementById('main-page').classList.add('loading');
    try {
        return await asyncFunc();
    } finally {
        hideLoader();
        document.getElementById('main-page').classList.remove('loading');
    }
}
window.AppData.showToast = function (message, type = 'info') {
    const toastEl = document.getElementById("liveToast");
    const toastMessage = document.getElementById("toastMessage");
    toastMessage.textContent = message;
    toastEl.className = `toast align-items-center text-bg-${type} border-0`;
    const bsToast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 7000 });
    bsToast.show();
}


window.AppData.getHoraires = async function(){
    const footersHoursContainer = document.getElementById('footer-hours');
    const result = await window.AppData.apiFetch("restaurant/1", "GET", null, false);
    if (!result.ok) {
        console.error("Impossible de récupérer les informations du restaurant.", result.message);
        return null;
    }
    const am = result.data.amOpeningTime;
    const pm = result.data.pmOpeningTime;
    const texte = `
    <p>Du mardi au dimanche : ${am[0]}-${am[1]}/${pm[0]}-${pm[1]}</p>`;
    footersHoursContainer.innerHTML = texte;
       window.AppData.horaires= {am: am, pm: pm};
    return window.AppData.horaires;
}



async function initHoraires() {
    await window.AppData.withLoader(async () => {
       window.AppData.horaires = await window.AppData.getHoraires();
    })


}

initHoraires();


window.AppData.pluralize = function (count, word) {
    return count > 1 ? word + 's' : word;
}

window.AppData.formatDate = function(dateTimeObject){
    if(!dateTimeObject || !dateTimeObject.date) return "";
    const dateObj = new Date(dateTimeObject.date);
    return dateObj.toLocaleDateString('fr-FR');
}
window.AppData.formatHour = function(dateTimeObject){
    if(!dateTimeObject || !dateTimeObject.date) return "";
    const dateObj = new Date(dateTimeObject.date);
    return dateObj.toLocaleString('fr-FR', {hour: "2-digit", minute: "2-digit"});
}