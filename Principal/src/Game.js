
import ManagementGame from "./scenes/ManagementGame.js";
import MenuScene from "./scenes/MenuScene.js";
import DesignGame from "./scenes/designGame.js";
import Load from "./scenes/Load.js";
import programmingMinigame from "./scenes/progMinigame.js";
import minigameEndScene from "./scenes/minigameEndScene.js";
import RPGScene from "./scenes/RPGScene.js";
import startMenu from "./scenes/startMenu.js";
import selectCharacter from "./scenes/selectCharacter.js";
import credits from "./scenes/credits.js";
import optionsScene from "./scenes/optionsScene.js";
import pauseScene from "./scenes/pauseScene.js";
import MenuChooseMiniGame from "./scenes/MenuChooseMiniGame.js";
import StoreScene from "./scenes/storeScene.js";
import dialogueScene from "./scenes/dialogueScene.js";
import defeatScene from "./scenes/defeatScene.js";
import winScene from "./scenes/winScene.js";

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
    scene: [Load,MenuScene,ManagementGame,programmingMinigame,minigameEndScene, 
            RPGScene, DesignGame, startMenu, selectCharacter, StoreScene, dialogueScene, defeatScene, MenuChooseMiniGame,
            pauseScene,optionsScene,credits,winScene],

    physics: {
        default: 'arcade', // elegir motor
        arcade: { // propiedades del motor
            gravity: { y: 300 },
            debug: false // true para ver info
        }
    },
};

new Phaser.Game(config);