import Route from "./Route.js";

//Définir ici vos routes
export const allRoutes = [
    new Route("/", "Accueil", "/pages/home.html", []),
    new Route("/galerie", "La galerie", "/pages/galerie.html", [], "/js/galerie.js"),
    new Route("/signin", "Connexion", "/pages/auth/signin.html", ["disconnected"],"/js/auth/signin.js"),
    new Route("/signup", "Inscription", "/pages/auth/signup.html", ["disconnected"],"/js/auth/signup.js"),
    new Route("/account", "Mon compte", "/pages/auth/account.html", ["ROLE_USER", "ROLE_ADMIN"],"/js/auth/account.js"),
    new Route("/editPassword", "Changement de mot de passe", "/pages/auth/editPassword.html", ["ROLE_USER", "ROLE_ADMIN"]),
    new Route("/allResa", "Vos réservations", "/pages/reservations/allResa.html", ["ROLE_USER"], "/js/reservations/allResa.js"),
    new Route("/reserver", "Réserver", "/pages/reservations/reserver.html", ["ROLE_USER", "ROLE_ADMIN"], "/js/reservations/reserver.js"),
    new Route("/restaurant", "Restaurant", "/pages/admin/restaurant.html", ["ROLE_ADMIN"], "/js/admin/restaurant.js"),
    new Route("/carteA", "Carte du restaurant", "/pages/admin/carte.html", ["ROLE_ADMIN"], "/js/admin/carte.js"),
    new Route("/menu", "Menus du restaurant", "/pages/admin/menu.html", ["ROLE_ADMIN"], "/js/admin/menu.js"),
    new Route("/carte", "Carte du restaurant", "/pages/carte.html", ["ROLE_USER", "ROLE_ADMIN"], "/js/carte.js"),
    new Route("/allResaA", "Vos réservations", "/pages/admin/allResaA.html", ["ROLE_ADMIN"], "/js/admin/allResaA.js"),


    ];

//Le titre s'affiche comme ceci : Route.titre - websitename
export const websiteName = "Quai Antique";