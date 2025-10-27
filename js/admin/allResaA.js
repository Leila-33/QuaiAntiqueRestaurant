let allResa = document.getElementById('allResa');

async function getBookings() {
    const result = await window.AppData.apiFetch("booking/allA/1");
    if (!result.ok) {
        console.error("Impossible de récupérer les réservations.", result.message);
        window.AppData.showToast(`Impossible de récupérer les réservations: ${result.message}`, "danger");
        return;
    }
    setBookings(result.data);
}



async function initInfos() {
    await window.AppData.withLoader(async () => {
        await getBookings();
    })

}
initInfos()


async function setBookings(bookings) {
    allResa.innerHTML = "";
    if (!Array.isArray(bookings) || bookings.length === 0) {
        allResa.classList.add('text-center');
        allResa.textContent = ("Il n'y pas de réservations.");
        return;
    }

    for (let booking of bookings) {
        const allergies = booking.allergy && booking.allergy.trim() !=="" ? booking.allergy : "Pas d'allergies"
        const reservation = window.AppData.createEl("p", ["text-center", "d-block", "allReservations"], `${booking.Client.firstName} ${booking.Client.lastName} |
             ${window.AppData.formatDate(booking.orderDate)} | ${window.AppData.formatHour(booking.orderHour)} | ${booking.guestNumber} ${window.AppData.pluralize(booking.guestNumber,"convive")} | ${allergies}`);
        let card = window.AppData.createEl("div", ["card", "mx-1", "mx-md-5", "mb-3", "shadow-sm"]);
        let cardBody = window.AppData.createEl("div", ["card-body", "rounded",  "card-avis-employe"]);
        cardBody.appendChild(reservation);
        card.appendChild(cardBody);
         card.style.cursor ="pointer";
    card.addEventListener("click", ()=>{window.location.href= `reserver?id=${booking.id}`;});
    allResa.appendChild(card);
    }
}