let allReservations = document.getElementById('allReservations');

async function getBookings() {
    const result = await window.AppData.apiFetch("booking/all/1");
    if (!result.ok) {
        console.error("Impossible de récupérer les réservations.", result.message);
        window.AppData.showToast(`Impossible de récupérer les réservations: ${result.message}`, "danger");
        return;
    }
    setBookings(result.data);
}

function setBookings(bookings){
    allReservations.innerHTML="";
    if (!bookings || bookings.length ===0){
        const noBooking = window.AppData.createEl("p", ["text-center", "text-muted"], "Aucune réservation pour ce restaurant.");
        allReservations.appendChild(noBooking);
    }
bookings.forEach( booking => {
    const allergies = booking.allergy && booking.allergy.trim() !=="" ? booking.allergy : "Pas d'allergies"
    const reservation = window.AppData.createEl("p", ["text-center", "d-block", "allReservations"], `${window.AppData.formatDate(booking.orderDate)} | ${window.AppData.formatHour(booking.orderHour)} | ${booking.guestNumber} ${window.AppData.pluralize(booking.guestNumber,"convive")} | ${allergies}`);
    reservation.style.cursor ="pointer";
    reservation.addEventListener("click", ()=>{window.location.href= `reserver?id=${booking.id}`;});
    allReservations.appendChild(reservation);
});

}
async function initInfos() {
    await window.AppData.withLoader(async () => {
        await getBookings();
    })

}
initInfos()

