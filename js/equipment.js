
/* =================================
   BABA NAM KEVALAM - EQUIPMENT
================================= */

import { player } from "./gameState.js";
import { updatePlayerStatus } from "./player.js";

// =================================
// UPDATE EQUIPMENT DISPLAY
// =================================

export function updateEquipmentDisplay() {

    const equippedWeapon = document.getElementById("equippedWeapon");
    const equippedArmor = document.getElementById("equippedArmor");

    const unequipWeaponButton =
        document.getElementById("unequipWeaponButton");

    const unequipArmorButton =
        document.getElementById("unequipArmorButton");

    if (!equippedWeapon || !equippedArmor) {
        return;
    }

    equippedWeapon.textContent = player.equippedWeapon || "None";
    equippedArmor.textContent = player.equippedArmor || "None";

    if (unequipWeaponButton) {
        unequipWeaponButton.hidden = !player.equippedWeapon;
    }

    if (unequipArmorButton) {
        unequipArmorButton.hidden = !player.equippedArmor;
    }
}

// =================================
// EQUIP WEAPON OR ARMOR
// =================================

export function equipItem(itemName) {

    const equipped = player.equipItem(itemName);

    if (!equipped) {
        return false;
    }

    updatePlayerStatus();
    updateEquipmentDisplay();

    const storyText = document.getElementById("storyText");

    if (itemName === "Iron Sword") {
        storyText.textContent =
            "You equipped the Iron Sword! Strength increased by 5.";
    } else if (itemName === "Wooden Shield") {
        storyText.textContent =
            "You equipped the Wooden Shield! Defense increased by 5.";
    }

    return true;
}

// =================================
// UNEQUIP WEAPON OR ARMOR
// =================================

export function unequipItem(itemName) {

    const unequipped = player.unequipItem(itemName);

    if (!unequipped) {
        return false;
    }

    updatePlayerStatus();
    updateEquipmentDisplay();

    const storyText = document.getElementById("storyText");

    storyText.textContent =
        `You unequipped the ${itemName}. Your base stats have been restored.`;

    return true;
}

// =================================
// UNEQUIP BUTTON EVENTS
// =================================

document.getElementById("unequipWeaponButton")
    .addEventListener("click", () => {
        unequipItem("Iron Sword");
    });

document.getElementById("unequipArmorButton")
    .addEventListener("click", () => {
        unequipItem("Wooden Shield");
    });
