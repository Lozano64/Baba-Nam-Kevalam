
/* =================================
   BABA NAM KEVALAM - INVENTORY
================================= */

import { player } from "./gameState.js";
import { equipItem } from "./equipment.js";
import { changePlayerHealth } from "./player.js";

// =================================
// ITEM INFORMATION
// =================================

const itemData = {
    "Health Potion": {
        icon: "🧪",
        description: "Restores 30 HP when used."
    },

    "Iron Sword": {
        icon: "⚔️",
        description: "A sturdy sword that increases your strength."
    },

    "Wooden Shield": {
        icon: "🛡️",
        description: "A wooden shield that increases your defense."
    },

    "Ancient Relic": {
        icon: "🔮",
        description: "A mysterious relic from an unknown civilization."
    },

    "Royal King's Seal": {
    icon: "👑",
    description: "An ancient royal seal discovered beneath the King's throne."
}

    
};



    // =================================
    // EQUIPMENT COMPARISON STATE
    // =================================

    let pendingEquipmentItem = null;


    // =================================
// ADD ITEM TO INVENTORY
// =================================

export function addInventoryItem(itemName, quantity = 1) {

    const existingItem = player.inventory.find(
        item => item.name === itemName
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        player.inventory.push({
            name: itemName,
            quantity: quantity
        });
    }

    updateInventory();
}

// =================================
// DISPLAY PLAYER INVENTORY
// =================================

export function updateInventory() {

    const inventoryList = document.getElementById("inventoryList");

    inventoryList.innerHTML = "";

    if (player.inventory.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-inventory";
        emptyMessage.textContent = "Your inventory is empty.";

        inventoryList.appendChild(emptyMessage);

        return;
    }

    player.inventory.forEach(item => {

        // ITEM CONTAINER
        const itemElement = document.createElement("div");
        itemElement.className = "inventory-item";

        // OPEN ITEM DETAILS
        itemElement.addEventListener("click", () => {
            showItemDetails(item.name);
        });

        // ITEM INFORMATION
        const itemInfo = document.createElement("div");
        itemInfo.className = "item-info";

        // ITEM ICON
        const itemIcon = document.createElement("span");
        itemIcon.className = "item-icon";
        itemIcon.textContent = itemData[item.name]?.icon || "📦";

        itemElement.appendChild(itemIcon);

        // ITEM NAME
        const itemName = document.createElement("h4");
        itemName.className = "item-name";
        itemName.textContent = item.name;

        // ITEM DESCRIPTION
        const itemDescription = document.createElement("p");
        itemDescription.className = "item-description";
        itemDescription.textContent =
        itemData[item.name]?.description || "An unknown item.";

        // ITEM QUANTITY
        const itemQuantity = document.createElement("span");
        itemQuantity.className = "item-quantity";
        itemQuantity.textContent = `x${item.quantity}`;

        itemInfo.appendChild(itemName);
        itemInfo.appendChild(itemDescription);
        itemInfo.appendChild(itemQuantity);

        itemElement.appendChild(itemInfo);

        // USE BUTTON
        const useButton = document.createElement("button");
        useButton.className = "item-use-button";
        useButton.textContent = "USE";

        useButton.addEventListener("click", (event) => {
        event.stopPropagation();

        if (
            item.name === "Iron Sword" ||
            item.name === "Wooden Shield"
        ) {
            showEquipmentComparison(item.name);
        } else {
            useItem(item.name);
        }
    });

        itemElement.appendChild(useButton);

        inventoryList.appendChild(itemElement);

    });

}

// =================================
// USE INVENTORY ITEM
// =================================

export function useItem(itemName) {

    const item = player.inventory.find(
        inventoryItem => inventoryItem.name === itemName
    );

    if (!item) {
        return;
    }

    // HEALTH POTION
    if (itemName === "Health Potion") {

        if (player.health >= player.maxHealth) {

            document.getElementById("storyText").textContent =
                "Your health is already full!";

            return;
        }

        changePlayerHealth(30);

        document.getElementById("storyText").textContent =
            "You used a Health Potion and recovered 30 HP.";

        item.quantity--;

    }

    // EQUIPMENT
    else if (
        itemName === "Iron Sword" ||
        itemName === "Wooden Shield"
    ) {

        const equipped = equipItem(itemName);

        if (!equipped) {
            return;
        }

        updateInventory();
        return;

    }

    // UNSUPPORTED ITEMS
    else {

        document.getElementById("storyText").textContent =
            "This item cannot be used yet.";

        return;
    }

    // REMOVE ITEM IF QUANTITY REACHES ZERO
    if (item.quantity <= 0) {

        player.inventory = player.inventory.filter(
            inventoryItem => inventoryItem !== item
        );

    }

    // REFRESH INVENTORY
    updateInventory();

}

// =================================
// SHOW ITEM DETAILS
// =================================

function showItemDetails(itemName) {

    const item = player.inventory.find(
        inventoryItem => inventoryItem.name === itemName
    );

    if (!item) return;

    const data = itemData[itemName] || {};

    const popup = document.getElementById("itemDetailsPopup");

    document.getElementById("detailsItemIcon").textContent =
        data.icon || "📦";

    document.getElementById("detailsItemName").textContent =
        item.name;

    document.getElementById("detailsItemDescription").textContent =
        data.description || "An unknown item.";

    document.getElementById("detailsItemQuantity").textContent =
        item.quantity;

    let effect = "No special effect.";

    if (itemName === "Health Potion") {
        effect = "Restores 30 HP.";
    } else if (itemName === "Iron Sword") {
        effect = "Increases Strength by 5.";
    } else if (itemName === "Wooden Shield") {
        effect = "Increases Defense by 5.";
    } else if (itemName === "Ancient Relic") {
        effect = "Mysterious item with unknown powers.";
    }

    document.getElementById("detailsItemEffect").textContent =
        effect;

    const useButton = document.getElementById("detailsUseButton");

    if (itemName === "Ancient Relic") {
        useButton.hidden = true;
    } else {
        useButton.hidden = false;
    }

    popup.hidden = false;

    useButton.onclick = () => {
        useItem(itemName);

        if (!player.inventory.some(item => item.name === itemName)) {
            popup.hidden = true;
        } else if (itemName === "Health Potion") {
            popup.hidden = true;
        }
    };
}

// =================================
// CLOSE ITEM DETAILS POPUP
// =================================

document.getElementById("closeItemDetails").addEventListener("click", () => {
    document.getElementById("itemDetailsPopup").hidden = true;
});


// =================================
// SHOW EQUIPMENT COMPARISON
// =================================

function showEquipmentComparison(itemName) {

    pendingEquipmentItem = itemName;

    const isWeapon = itemName === "Iron Sword";

    const popup = document.getElementById(
        "equipmentComparisonPopup"
    );

    const currentStrength = player.strength;
    const currentDefense = player.defense;

    // Calculate stats after equipping
    const newStrength = isWeapon
        ? player.baseStrength + 5
        : player.baseStrength;

    const newDefense = !isWeapon
        ? player.baseDefense + 5
        : player.baseDefense;

    // ITEM INFORMATION
    document.getElementById("comparisonItemIcon").textContent =
        isWeapon ? "⚔️" : "🛡️";

    document.getElementById("comparisonItemName").textContent =
        itemName;

    // CURRENT STATS
    document.getElementById("currentStrength").textContent =
        currentStrength;

    document.getElementById("currentDefense").textContent =
        currentDefense;

    // NEW STATS
    document.getElementById("newStrength").textContent =
        newStrength;

    document.getElementById("newDefense").textContent =
        newDefense;

    // BONUS INFORMATION
    document.getElementById("equipmentBonus").textContent =
        isWeapon ? "+5 Strength" : "+5 Defense";

    popup.hidden = false;
}

// =================================
// CONFIRM EQUIPMENT
// =================================

document.getElementById("confirmEquipButton").addEventListener("click", () => {

    if (!pendingEquipmentItem) return;

    const itemName = pendingEquipmentItem;

    pendingEquipmentItem = null;

    document.getElementById("equipmentComparisonPopup").hidden = true;

    useItem(itemName);
});

// =================================
// CANCEL EQUIPMENT
// =================================

document.getElementById("cancelEquipButton").addEventListener("click", () => {

    pendingEquipmentItem = null;

    document.getElementById("equipmentComparisonPopup").hidden = true;
});

// =================================
// CLOSE EQUIPMENT COMPARISON
// =================================

document.getElementById("closeEquipmentComparison").addEventListener("click", () => {

    pendingEquipmentItem = null;

    document.getElementById("equipmentComparisonPopup").hidden = true;
});
