
/* =================================
   THE LOST KINGDOM - GAME SYSTEM
================================= */


/* =================================
   PLAYER GAME STATE
================================= */


class GameState {

    constructor() {
        this.health = 100;
        this.maxHealth = 100;

        this.strength = 10;
        this.defense = 5;

        this.baseStrength = 10;
        this.baseDefense = 5;

        this.equippedWeapon = null;
        this.equippedArmor = null;

        this.inventory = [];
        this.choicesMade = [];
        this.currentChapter = 1;
    }

    // ADD ITEM TO INVENTORY
    addItem(item) {

        const existingItem = this.inventory.find(
            inventoryItem => inventoryItem.name === item
        );

        if (existingItem) {
            existingItem.quantity++;
        } else {
            this.inventory.push({
                name: item,
                quantity: 1
            });
        }
    }

    // EQUIP WEAPON OR ARMOR
    equipItem(itemName) {

        if (itemName === "Iron Sword") {
            this.equippedWeapon = itemName;
            this.strength = this.baseStrength + 5;
            return true;
        }

        if (itemName === "Wooden Shield") {
            this.equippedArmor = itemName;
            this.defense = this.baseDefense + 5;
            return true;
        }

        return false;
    }

    // RECORD PLAYER CHOICE
    recordChoice(choice) {
        this.choicesMade.push(choice);
    }

}



// CREATE PLAYER STATE

const player = new GameState();


// =================================
// GET HTML ELEMENTS
// =================================

const mainMenu = document.querySelector(".main-menu");
const storyScreen = document.getElementById("storyScreen");

const startButton = document.getElementById("startButton");

const storyText = document.getElementById("storyText");
const storyChoices = document.getElementById("storyChoices");

const inventoryList = document.getElementById("inventoryList");


// =================================
// PLAYER STATUS ELEMENTS
// =================================

const playerHealth = document.getElementById("playerHealth");
const playerStrength = document.getElementById("playerStrength");
const playerDefense = document.getElementById("playerDefense");
const playerChapter = document.getElementById("playerChapter");


// =================================
// UPDATE PLAYER STATUS
// =================================

function updatePlayerStatus() {

    playerHealth.textContent =
        `${player.health} / ${player.maxHealth}`;

    playerStrength.textContent = player.strength;

    playerDefense.textContent = player.defense;

    playerChapter.textContent = player.currentChapter;

}


// =================================
// DISPLAY PLAYER INVENTORY
// =================================

function updateInventory() {


// =================================
// USE INVENTORY ITEM
// =================================


function useItem(itemName) {

    const item = player.inventory.find(
        inventoryItem => inventoryItem.name === itemName
    );

    if (!item) {
        return;
    }

    // HEALTH POTION
    if (itemName === "Health Potion") {

        if (player.health >= player.maxHealth) {
            storyText.textContent =
                "Your health is already full!";
            return;
        }

        changePlayerHealth(30);

        storyText.textContent =
            "You used a Health Potion and recovered 30 HP.";

    }

    // EQUIPMENT
    else if (
        itemName === "Iron Sword" ||
        itemName === "Wooden Shield"
    ) {

        const equipped = player.equipItem(itemName);

        if (!equipped) {
            return;
        }

        updatePlayerStatus();

        if (itemName === "Iron Sword") {
            storyText.textContent =
                "You equipped the Iron Sword! Strength increased by 5.";
        } else {
            storyText.textContent =
                "You equipped the Wooden Shield! Defense increased by 5.";
        }

    }

    // UNSUPPORTED ITEMS
    else {
        storyText.textContent =
            "This item cannot be used yet.";
        return;
    }

    // REDUCE ITEM QUANTITY
    item.quantity--;

    if (item.quantity <= 0) {

        player.inventory = player.inventory.filter(
            inventoryItem => inventoryItem !== item
        );

    }

    updateInventory();

}



    inventoryList.innerHTML = "";

    if (player.inventory.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-inventory";

        emptyMessage.textContent = "Your inventory is empty.";

        inventoryList.appendChild(emptyMessage);

        return;
    }

    player.inventory.forEach(item => {

        const itemElement = document.createElement("div");

        itemElement.className = "inventory-item";

        const itemName = document.createElement("span");
        itemName.textContent = item.name;

        const itemQuantity = document.createElement("span");
        itemQuantity.textContent = `x${item.quantity}`;

        itemElement.appendChild(itemName);
        itemElement.appendChild(itemQuantity);

        
        // CREATE USE BUTTON
        const useButton = document.createElement("button");

        useButton.textContent = "USE";

        useButton.addEventListener("click", () => {
            useItem(item.name);
        });

        itemElement.appendChild(useButton);

        inventoryList.appendChild(itemElement);


    });

}


// =================================
// UPDATE PLAYER HEALTH
// =================================

function changePlayerHealth(amount) {

    player.health += amount;

    player.health = Math.min(
        player.health,
        player.maxHealth
    );

    player.health = Math.max(
        player.health,
        0
    );

    updatePlayerStatus();

    console.log("Current Health:", player.health);

}


// =================================
// UPDATE PLAYER STRENGTH
// =================================

function changePlayerStrength(amount) {

    player.strength += amount;

    player.strength = Math.max(
        player.strength,
        0
    );

    updatePlayerStatus();

    console.log("Current Strength:", player.strength);

}


// =================================
// UPDATE PLAYER DEFENSE
// =================================

function changePlayerDefense(amount) {

    player.defense += amount;

    player.defense = Math.max(
        player.defense,
        0
    );

    updatePlayerStatus();

    console.log("Current Defense:", player.defense);

}


// =================================
// START NEW GAME
// =================================

function startGame() {

    // Hide the main menu
    mainMenu.hidden = true;

    // Show the story screen
    storyScreen.hidden = false;

    // Display the introduction
    storyText.textContent =
        "You wake up in a mysterious land. " +
        "The sky is dark, the wind is cold, " +
        "and an unfamiliar forest surrounds you. " +
        "Somewhere beyond the trees lies a forgotten kingdom.";

    // Display the available choices
    showInitialChoices();

    // Update player status
    updatePlayerStatus();

    // Display player inventory
    updateInventory();

}


// =================================
// BUTTON EVENT
// =================================

startButton.addEventListener("click", startGame);


// =================================
// DISPLAY INITIAL CHOICES
// =================================

function showInitialChoices() {

    storyChoices.innerHTML = "";

    const choices = [
        {
            text: "Explore the Forest",
            action: "explore"
        },
        {
            text: "Search the Area",
            action: "search"
        },
        {
            text: "Follow the Road",
            action: "road"
        }
    ];

    choices.forEach(choice => {

        const button = document.createElement("button");

        button.textContent = choice.text;

        button.addEventListener("click", () => {
            handleChoice(choice.action);
        });

        storyChoices.appendChild(button);

    });

}


// =================================
// HANDLE PLAYER CHOICES
// =================================

function handleChoice(action) {

    player.recordChoice(action);

    switch (action) {

        case "explore":

            storyText.textContent =
                "You enter the dark forest. Strange sounds echo between the trees.";

            showFollowUpChoices([
                {
                    text: "Investigate the Strange Sound",
                    action: "investigate"
                },
                {
                    text: "Return to the Starting Area",
                    action: "return"
                }
            ]);

            break;


        case "search":

            storyText.textContent =
                "You search the area and discover an old mysterious object.";

            showFollowUpChoices([
                {
                    text: "Take the Object",
                    action: "take"
                },
                {
                    text: "Leave the Object",
                    action: "leave"
                }
            ]);

            break;


        case "road":

            storyText.textContent =
                "You follow the road and notice a distant kingdom beyond the hills.";

            showFollowUpChoices([
                {
                    text: "Walk Toward the Kingdom",
                    action: "kingdom"
                },
                {
                    text: "Rest Beside the Road",
                    action: "rest"
                }
            ]);

            break;

    }

}


// =================================
// DISPLAY FOLLOW-UP CHOICES
// =================================

function showFollowUpChoices(choices) {

    storyChoices.innerHTML = "";

    choices.forEach(choice => {

        const button = document.createElement("button");

        button.textContent = choice.text;

        button.addEventListener("click", () => {
            handleNextChoice(choice.action);
        });

        storyChoices.appendChild(button);

    });

}


// =================================
// HANDLE SECOND DECISIONS
// =================================

function handleNextChoice(action) {

    player.recordChoice(action);

    console.log("Player Decisions:", player.choicesMade);

    switch (action) {

        case "investigate":

        storyText.textContent =
            "You discover a mysterious traveler hiding behind the trees. " +
            "He gives you an Iron Sword to help you survive.";

        break;


        case "return":

            storyText.textContent =
                "You return to the place where your adventure began.";

            break;


        
        case "take":

            storyText.textContent =
                "You pick up the mysterious object. It begins to glow.";

            // Add item to inventory
            player.addItem("Ancient Relic");

            // Refresh inventory display
            updateInventory();

            console.log("Player Inventory:", player.inventory);

            break;



        case "leave":

        storyText.textContent =
            "You leave the Ancient Relic behind. " +
            "Nearby, you discover an old Wooden Shield.";

        player.addItem("Wooden Shield");

        updateInventory();

        break;

        case "kingdom":

            storyText.textContent =
                "You approach the kingdom gates. A guard notices you.";

            break;


        
        case "rest":

            storyText.textContent =
                "You rest beside the road and discover a Health Potion.";

            // Add Health Potion to inventory
            player.addItem("Health Potion");

            // Update inventory display
            updateInventory();

            console.log("Player Inventory:", player.inventory);

            break;


    }

    storyChoices.innerHTML = "";

}
