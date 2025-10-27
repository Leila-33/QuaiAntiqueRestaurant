const params = new URLSearchParams(window.location.search);
const bookingId = params.get('id');
const boutons = document.getElementById('boutons');
const DeleteBookingModal = new bootstrap.Modal('#DeleteBookingModal');
if (bookingId){
    const btnAnnuler = window.AppData.createEl('button', ['btn', 'btn-danger'], 'Annuler');
    btnAnnuler.addEventListener('click',() => {DeleteBookingModal.show();})
    boutons.appendChild(btnAnnuler);
}
const btnDeleteBooking = document.getElementById('btnDeleteBooking');
btnDeleteBooking.addEventListener("click", async () => { await window.AppData.withLoader(async () => {await deleteBooking(); DeleteBookingModal.hide()})});

const NomInput = document.getElementById('NomInput');
const PrenomInput = document.getElementById('PrenomInput');
const AllergieInput = document.getElementById('AllergieInput');
const NbConvivesInput = document.getElementById('NbConvivesInput');
window.AppData.NbFeedback = document.getElementById('NbConvivesFeedback');
const placesDispoText = document.getElementById('placesDispoText');
const midiRadio = document.getElementById('midiRadio');
const soirRadio = document.getElementById('soirRadio');
const radioFeedback = document.getElementById('radioFeedback');
const selectHour = document.getElementById('selectHour');
const DateInput = document.getElementById('DateInput');
const dateDepartFeedback = document.getElementById('dateDepartFeedback');
const now = new Date();
const today = now.toISOString().split('T')[0];
DateInput.setAttribute('min', today);
const btnReserver = document.getElementById('btnReserver');
btnReserver.disabled=true;
btnReserver.addEventListener("click", async () => { await window.AppData.withLoader(async () => {if (window.AppData.isConnected()){await reserver()} else {window.location.replace("/");}} ) });
const reserverForm = document.getElementById('reserverForm');
let user;
[AllergieInput, NbConvivesInput, DateInput, midiRadio, soirRadio, DateInput, selectHour].forEach(item => item.addEventListener("input", validateFormReserver));
let nbPlacesDisponibles;
async function initInfos() {
    await window.AppData.withLoader(async () => {
        user = await window.AppData.getInfosUser();
        await initReservationForm();
        await initHoraires();
    })


}

initInfos();

async function initReservationForm(){
    if (!bookingId) return;

    if (!window.AppData.isConnected()){return;}

        const result = await window.AppData.apiFetch(`booking/${bookingId}`)
        if (!result.ok){ 
            window.AppData.showToast(`Impossible de charger la réservation: ${result.message}`, "danger");}
        const currentUserId = user.id;
        const booking = result.data;
        if (booking.Client.id !== currentUserId && window.AppData.getRole() !== "ROLE_ADMIN"){
            window.AppData.showToast("Accès refusé", "danger");
            return;
        }
        remplirFormulaire(booking);
        }





function remplirFormulaire(booking){
AllergieInput.value = booking.allergy;
NbConvivesInput.value = Number(booking.guestNumber);
DateInput.value = formatDateInput(booking.orderDate);
selectHour.value = window.AppData.formatHour(booking.orderHour);
}

function formatDateInput(bookingDate){
    const date = new Date(bookingDate.date)
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() +1).padStart(2,"0");
    const dd = String(date.getDate()).padStart(2,"0");
    return `${yyyy}-${mm}-${dd}`;
}
async function getBookings()
 {
    let dataForm = new FormData(reserverForm);
    const session = midiRadio.checked ? "am" : "pm";
    let body = {
        "date" : dataForm.get("Date"),
        "session" : session
    };
    const result = await window.AppData.apiFetch("restaurant/nbPlaces/1 ",  "POST", body);
    if (!result.ok) {
        console.error("Impossible de récupérer le nombre de places disponibles.", result.message);
        window.AppData.showToast(`Impossible de récupérer le nombre de places disponibles: ${result.message}`, "danger");
        return ;
    }
    nbPlacesDisponibles = result.data.remaining_places;
    if (nbPlacesDisponibles !== null){
    placesDispoText.textContent= `Il reste ${nbPlacesDisponibles} ${window.AppData.pluralize(nbPlacesDisponibles, "place")} ${window.AppData.pluralize(nbPlacesDisponibles, "disponible")}.`;
}
}

async function reserver() {
    let dataForm = new FormData(reserverForm);
    let body = {
        "guestNumber": Number(dataForm.get("NbConvives")),
        "orderDate" : dataForm.get("Date"),
        "orderHour" : dataForm.get("Heure"),
        "allergy" : dataForm.get("Allergies"),
        "restaurant_id" : 1
    };
    let result;
    if (bookingId) { result = await window.AppData.apiFetch(`booking/${bookingId}`, "PUT", body) }
      else{result = await window.AppData.apiFetch("booking", "POST", body) }
    if (!result.ok) {
        console.error("Erreur lors de l'opération sur la réservation.", result.message);
        window.AppData.showToast(`Erreur lors de l'opération sur la réservation: ${result.message}`, "danger");
        return;
    }
    const action = bookingId  ? "mise à jour" : "ajoutée";
    window.AppData.showToast(`Réservation ${action} avec succès.`, "success");
    if (!bookingId){
        [AllergieInput, NbConvivesInput, DateInput, midiRadio, soirRadio, DateInput].forEach(item => {item.value=""; item.classList.remove("is-valid");});}
    btnReserver.disabled = true;
}


async function validateFormReserver(){
    const dateOk = window.AppData.validateDate(DateInput, dateDepartFeedback, "La date de départ doit être aujourd'hui ou dans le futur.", (inputDate, today) => inputDate >= today);
    const NbConvivesOk = window.AppData.validateNbPositif(NbConvivesInput, "nombre maximum de convives", nbPlacesDisponibles);
    const radioOk = validateRadio(DateInput.value, midiRadio, soirRadio, radioFeedback);
    btnReserver.disabled = !(dateOk && NbConvivesOk && radioOk);
    if(dateOk && NbConvivesOk && radioOk){
        btnReserver.disabled=false;
        await getBookings();
    } else{
        btnReserver.disabled=true;
    }

}

function validateRadio(dateChoisie){
    const isToday = dateChoisie && new Date(dateChoisie).toDateString() === now.toDateString();
    function clearValidation(){
        [midiRadio, soirRadio].forEach(r => { r.classList.remove('is-invalid', "is-valid");});
        radioFeedback.textContent="";
    }
    clearValidation();
    if (isToday){
        let currentHour = now.getHours();
        let currentMinute = now.getMinutes();
    currentMinute = Math.ceil(currentMinute/15)*15;
    if (currentMinute === 60){
        currentMinute = 0 ;
        currentHour++ ;
    }
    let [amEndHour, amEndMinute] = window.AppData.horaires.am[1].split(":").map(Number);
    const [pmEndHour, pmEndMinute] = window.AppData.horaires.pm[1].split(":").map(Number);
    if (currentHour >= pmEndHour){
        return window.AppData.setClass(false, soirRadio, radioFeedback, "Veuillez saisir une autre date.");}
    if (currentHour >= amEndHour && midiRadio.checked){
        return window.AppData.setClass(false, midiRadio, radioFeedback, "La session du midi est terminé.");}
    if(midiRadio.checked){
        return window.AppData.setClass(true, midiRadio);}
    if(soirRadio.checked){
        return window.AppData.setClass(true, soirRadio);}
    }
    else {
    if(midiRadio.checked){
        return window.AppData.setClass(true, midiRadio);}
    if(soirRadio.checked){
        return window.AppData.setClass(true, soirRadio);}

}}

async function getInfosUser() {
    const result = await window.AppData.apiFetch("me");
    if (!result.ok) {
        console.error("Impossible de récupérer les informations de l'utilisateur.", result.message);
        window.AppData.showToast(`Impossible de récupérer les informations de l'utilisateur: ${result.message}`, "danger");
        return null;
    }
    setInfosUser(result.data);
}

function setInfosUser(user) {
    NomInput.value = user.firstName;
    PrenomInput.value = user.lastName;
    AllergieInput.value = user.allergy;
    NbConvivesInput.value = user.guestNumber;

    
}

function generateTimeSlots(start, end, dateChoisie){
    const slots = [];
    let [startHour, startMinute] = start.split(":").map(Number);
    const [endHour, endMinute] = end.split(":").map(Number);
    
    let hour = startHour;
    let minute = startMinute;
    const isToday = dateChoisie && new Date(dateChoisie).toDateString() === now.toDateString();
    if (isToday){
        let currentHour = now.getHours();
        let currentMinute = now.getMinutes();
    currentMinute = Math.ceil(currentMinute/15)*15;
    if (currentMinute === 60){
        currentMinute = 0 ;
        currentHour++ ;
    }
    if (currentHour > startHour || (currentHour === startHour && currentMinute > startMinute)){
        hour = currentHour;
        minute = currentMinute;}}
  
    while (hour < endHour || (hour == endHour && minute <= endMinute)){
        const formatted = `${hour.toString().padStart(2,"0")}:${minute.toString().padStart(2,"0")}`;

    slots.push(formatted);
    minute +=15;
    if (minute >= 60){
        minute = 0;
        hour++;
    }}
    return slots;
}

function initHoraires(){

function updateSelect(plage){
    const heures = generateTimeSlots(plage[0], plage[1], DateInput.value);
    selectHour.innerHTML="";
    heures.forEach(h => {
        const opt =  window.AppData.createEl("option", [], h);
        selectHour.appendChild(opt);
    });

}

function refreshHeures(){
if (soirRadio.checked) updateSelect(window.AppData.horaires.pm);
else updateSelect(window.AppData.horaires.am);}
refreshHeures();


[midiRadio, soirRadio, DateInput].forEach(item => item.addEventListener("change", refreshHeures));
}


async function deleteBooking() {
    if (!bookingId) {
        console.error('ID de la réservation invalide.');
        return;
    }
    const result = await window.AppData.apiFetch(`booking/${bookingId}`, "DELETE");
    if (!result.ok) {
        console.error('Erreur lors de la suppression.', result.message);
        window.AppData.showToast(`Erreur lors de la suppression: ${result.message}`, "danger");
        return;
    }
    window.AppData.showToast(`Réservation annulée avec succès.`, "success");
    setTimeout(() => { window.location.replace("/");}, 3000);

}