
/* =================================
   BABA NAM KEVALAM - GAME STATE
================================= */

// SHARED INVENTORY AND EQUIPMENT
const sharedData = {
    inventory: [],
    equippedWeapon: null,
    equippedArmor: null
};

export class GameState {

    constructor() {
        this.health = 100;
        this.maxHealth = 100;

        this.strength = 10;
        this.defense = 5;

        this.baseStrength = 10;
        this.baseDefense = 5;

        this.choicesMade = [];
        this.currentChapter = 1;
        this.currentScene = "start";

        this.level = 1;
        this.xp = 0;
        this.xpToNextLevel = 100;
    }

    // SHARED INVENTORY AND EQUIPMENT
    get inventory() {
        return sharedData.inventory;
    }

    set inventory(value) {
        sharedData.inventory = value;
    }

    get equippedWeapon() {
        return sharedData.equippedWeapon;
    }

    set equippedWeapon(value) {
        sharedData.equippedWeapon = value;
    }

    get equippedArmor() {
        return sharedData.equippedArmor;
    }

    set equippedArmor(value) {
        sharedData.equippedArmor = value;
    }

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

    updateEquipmentStats() {
        this.strength = this.baseStrength;
        this.defense = this.baseDefense;

        if (this.equippedWeapon === "Iron Sword") {
            this.strength += 5;
        }

        if (this.equippedArmor === "Wooden Shield") {
            this.defense += 5;
        }
    }

    equipItem(itemName) {
        if (itemName === "Iron Sword") {
            this.equippedWeapon = itemName;
        } else if (itemName === "Wooden Shield") {
            this.equippedArmor = itemName;
        } else {
            return false;
        }

        this.updateEquipmentStats();
        return true;
    }

    unequipItem(itemName) {
        if (itemName === "Iron Sword") {
            if (this.equippedWeapon !== itemName) return false;
            this.equippedWeapon = null;

        } else if (itemName === "Wooden Shield") {
            if (this.equippedArmor !== itemName) return false;
            this.equippedArmor = null;

        } else {
            return false;
        }

        this.updateEquipmentStats();
        return true;
    }

    recordChoice(choice) {
        this.choicesMade.push(choice);
    }
}

// CREATE BOTH CHARACTERS
export const barak = new GameState();
export const baste = new GameState();

let activeCharacter = "Barak";

// GET ACTIVE CHARACTER
export function getActiveCharacter() {
    return activeCharacter;
}

// SWITCH ACTIVE CHARACTER
export function setActiveCharacter(name) {
    if (name !== "Barak" && name !== "Baste") {
        return false;
    }

    activeCharacter = name;
    return true;
}

// RESET BOTH CHARACTERS FOR NEW GAME
export function resetCharacters() {
    Object.assign(barak, new GameState());
    Object.assign(baste, new GameState());

    sharedData.inventory = [];
    sharedData.equippedWeapon = null;
    sharedData.equippedArmor = null;

    activeCharacter = "Barak";
}

// SAVE BOTH CHARACTERS AND SHARED DATA
function saveAllCharacters() {
    const saveData = {
        activeCharacter,
        barak: { ...barak },
        baste: { ...baste },
        shared: {
            inventory: sharedData.inventory,
            equippedWeapon: sharedData.equippedWeapon,
            equippedArmor: sharedData.equippedArmor
        }
    };

    localStorage.setItem(
        "lostKingdomSave",
        JSON.stringify(saveData)
    );

    console.log("Game Saved!");
    return true;
}

// LOAD BOTH CHARACTERS AND SHARED DATA
function loadAllCharacters() {
    const savedData = localStorage.getItem("lostKingdomSave");

    if (!savedData) return false;

    try {
        const data = JSON.parse(savedData);

        // SUPPORT THE PREVIOUS SAVE FORMAT
        if (!data.barak || !data.baste) {
            Object.assign(barak, data);
            Object.assign(baste, new GameState());

            sharedData.inventory = data.inventory || [];
            sharedData.equippedWeapon = data.equippedWeapon || null;
            sharedData.equippedArmor = data.equippedArmor || null;

            activeCharacter = "Barak";
        } else {
            Object.assign(barak, data.barak);
            Object.assign(baste, data.baste);

            sharedData.inventory = data.shared.inventory || [];
            sharedData.equippedWeapon = data.shared.equippedWeapon;
            sharedData.equippedArmor = data.shared.equippedArmor;

            activeCharacter = data.activeCharacter || "Barak";
        }

        barak.updateEquipmentStats();
        baste.updateEquipmentStats();

        console.log("Game Loaded!");
        return true;

    } catch (error) {
        console.error("Failed to load saved game:", error);
        return false;
    }
}

// KEEP EXISTING PLAYER IMPORTS WORKING
export const player = new Proxy({}, {
    get(_target, property) {
        if (property === "saveGame") {
            return saveAllCharacters;
        }

        if (property === "loadGame") {
            return loadAllCharacters;
        }

        const currentPlayer =
            activeCharacter === "Barak" ? barak : baste;

        const value = currentPlayer[property];

        return typeof value === "function"
            ? value.bind(currentPlayer)
            : value;
    },

    set(_target, property, value) {
        const currentPlayer =
            activeCharacter === "Barak" ? barak : baste;

        currentPlayer[property] = value;
        return true;
    }
});
