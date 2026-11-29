
import ManagementGame from "./scenes/ManagementGame.js";
import MenuScene from "./scenes/MenuScene.js";
import DesignGame from "./scenes/designGame.js";
import Load from "./scenes/Load.js";
import programmingMinigame from "./scenes/progMinigame.js";
import minigameEndScene from "./scenes/minigameEndScene.js";
import RPGScene from "./scenes/RPGScene.js";
import StartMenu from "./scenes/startMenu.js";
import selectCharacter from "./scenes/selectCharacter.js";
<<<<<<< HEAD
import StoreScene from "./scenes/storeScene.js";

=======
import dialogueScene from "./scenes/dialogueScene.js";
import defeatScene from "./scenes/defeatScene.js";
>>>>>>> fd420b47d2a876d0f2c61cc32ba8e6d3d8ef9c18
let config = {
    parent: 'Juego',
    type: Phaser.AUTO,

    width: 1100,
    height: 620,
    scale: {
        autoCenter: Phaser.Scale.CENTER_HORIZONTALLY
    },
    pixelArt: false,
    backgroundColor: '#ff69b4',
<<<<<<< HEAD
    scene: [Load,MenuScene,ManagementGame,programmingMinigame,minigameEndScene, RPGScene, DesignGame, StartMenu, selectCharacter, StoreScene],
=======
    scene: [Load,MenuScene,ManagementGame,programmingMinigame,minigameEndScene, RPGScene, DesignGame, StartMenu, selectCharacter, dialogueScene, defeatScene],
>>>>>>> fd420b47d2a876d0f2c61cc32ba8e6d3d8ef9c18
    physics: {
        default: 'arcade', // elegir motor
        arcade: { // propiedades del motor
            gravity: { y: 300 },
            debug: true // true para ver info
        }
    },
};

new Phaser.Game(config);