categoriesContainer = document.getElementById('categoriesContainer');
menuContainer = document.getElementById('menuContainer');
async function initCarte() {
    await window.AppData.withLoader(async () => {
        await getCategories();
        await getPlats();
        await getMenus();

    })
}
initCarte();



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
        if (categories.length > 0) {
        categories.forEach(category => {
            const card = window.AppData.createEl("div", ["card", "image-card", "mb-3"]);
            const cardBody = window.AppData.createEl("div", ["card-body", "shadow", "p-3", "bg-body-tertiary", "rounded"]);
            const cardTitle = window.AppData.createEl("h5", ["text-center", "card-title"], category.title);
            const platsDiv = window.AppData.createEl("div", ["row", "row-cols-md-3"]);
            platsDiv.id = `plats-category-${category.id}`;
            [cardTitle, platsDiv].forEach(child => { cardBody.appendChild(child); });
            card.appendChild(cardBody);
            categoriesContainer.appendChild(card);
        });
    }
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
            [cardTitle, platDescription, platPrice].forEach(child => { cardBody.appendChild(child); });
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












function addMenuCard(menu)  {
            const menuCard = window.AppData.createEl("div", ['col']);
       const card = window.AppData.createEl("div", ["card", "image-card", "mb-3"]);
            const cardBody = window.AppData.createEl("div", ["card-body", "text-center", "shadow", "p-3", "bg-body-tertiary", "rounded"]);
            const cardTitle = window.AppData.createEl("h5", ["card-title", "fw-bold"], `${window.AppData.sanitizeHtml(menu.title)}`);
            const menuDescription = window.AppData.createEl("div", ["card-text"], `${window.AppData.sanitizeHtml(menu.description)}`);
            const menuPrice = window.AppData.createEl("div", ["card-text"], `${Number(menu.price)} €`);
            categoriesText = menu.categories.map(cat => window.AppData.sanitizeHtml(cat.title)).join(",");
            const categoriesDiv = window.AppData.createEl("div", ["card-text"], `Catégories : ${categoriesText}`);


            [cardTitle, menuDescription, menuPrice, categoriesDiv].forEach(child => { cardBody.appendChild(child); });
             card.appendChild(cardBody);
            menuCard.appendChild(card);
            menuContainer.appendChild(menuCard);
        };





async function getMenus() {
    const result = await window.AppData.apiFetch("menu/all ");
    if (!result.ok) {
        console.error("Impossible de récupérer les menus du restaurant.", result.message);
        window.AppData.showToast(`Impossible de récupérer les menus du restaurant: ${result.message}`, "danger");
        return ;
    }
    menuContainer.innerHTML="";
    const menus = result.data;
    menus.forEach(menu => addMenuCard(menu));
}


        

