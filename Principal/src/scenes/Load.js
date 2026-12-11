export default class Load extends Phaser.Scene{

    constructor()
    {
        super({key:'Load'});
    }
    preload()
    {
         this.load.setPath("../Principal/assets/IMG/") // Path
        // UI
        this.load.image('mini', 'UI/misushi.png');
      
        
           
    }
    create()
    {

    
        this.lod = this.add.image( 550, 310,'mini');
        this.lod.setDisplaySize(400,400);
        // Load Fuente
        this.load.setPath("../Principal/assets/TTF/") // Path
        this.load.font('paperFont','ChirumiruPapercutFont-lDLe.ttf')
        // Load Imagenes
        this.load.setPath("../Principal/assets/IMG/") // Path

        // UI
        this.load.image('SceneButton', 'UI/buttonscene.png');
        this.load.image('GithubBackground', 'UI/GithubBackground.png');
        this.load.image('playButton','UI/playButton.png');
        this.load.image('creditsButton','UI/creditsButton.png');
        this.load.image('optionsButton', 'UI/optionsButton.png');
        this.load.image('exitButton', 'UI/exitButton.png');
        this.load.image('backButton','UI/backButton.png');
        // Start, opciones y creditos
        this.load.image('creditsBackground','UI/creditsBackground.png');
        this.load.image('gameLogo','UI/logo.png');
        this.load.image('soundBall','UI/soundBall.png');
        this.load.image('startBackground','UI/startBackground.png');
        this.load.image('optionsBackground','UI/optionsBackground.png');
        // Profesores 
        this.load.image('Toni', 'Prof/Toni.png');
        this.load.image('Pablo', 'Prof/Pablo.png');
        this.load.image('Ruben', 'Prof/Ruben.png');
        this.load.image('MarcoPedro', 'Prof/MarcoPedro.png'); 
        this.load.image('PedroAntonio', 'Prof/PedroAntonio.png'); 
          //shop
         this.load.image("designPanel",'Shop/desingpanel.png' );
           this.load.image("managementPanel",'Shop/gestpanel.png' );
             this.load.image("programmingPanel",'Shop/programpanel.png' );
          this.load.image('ToniC', 'Prof/ToniChibi.png');
        this.load.image('PabloC', 'Prof/PabloChibi.png');
        this.load.image('RubenC', 'Prof/RubenChibi.png');
        
        //Extras
        this.load.image('Narrador', 'Extras/Narrador.png'); 
        // Minijuego Gestion 
        this.load.image('BackgroundManagment', 'MinijuegoManagement/Fondo.jpg');
        this.load.image('Player', 'MinijuegoManagement/Player.png');
        this.load.image('Ball', 'MinijuegoManagement/Ball.png'); 
        this.load.image('Arrow', 'MinijuegoManagement/Arrow.png');
        // Minijuego Design
        this.load.image('obstacles', 'MinijuegoDesign/obstacles.png');
        this.load.image('player', 'MinijuegoDesign/player.png');
        this.load.image('backgroundMenuChooseMiniGame', 'MinijuegoDesign/BackgroundMenuChooseMiniGame.jpg');
        this.load.image('BackgroundDesign', 'MinijuegoDesign/backgroundDesign.png');
        // Minijuego Programacion
        this.load.spritesheet('playerprog','MinijuegoProgramming/playerprog.png',{frameWidth:64,frameHeight:64});
        this.load.image('objectprog', 'MinijuegoProgramming/objectprog.png');
        this.load.image('BackgroundProgramming', 'MinijuegoProgramming/progBackground.png');
        // RPG
        this.load.image('enemyFace1', 'RPG/enemyFace1.png');
        this.load.image('enemyFace2', 'RPG/enemyFace2.png');
        this.load.image('enemyFace3', 'RPG/enemyFace3.png');
        //Dialogue
        this.load.image('dialogueBackground', 'Dialogue/backgroundCafe.png');
        this.load.image('BackgroundChoose', 'Dialogue/backgroundChoose.png');
        //ChooseMinigame
        this.load.image('chooseMinigameBackground', 'ChooseMinigame/backgroundLab.png');
        this.load.image('storeBackground', 'Store/background.png');
        // cargamos los json
        this.load.setPath("./Principal/assets/JSON/");
        this.load.json('skillsData', 'skills.json'); //Compendio de habilidades
        this.load.json('enemiesData', 'enemies.json'); // Compendio de enemigos
        this.load.json('levelsData', 'levels.json'); //Compendio de niveles con la lista de los indices de 
        this.load.json('playerData', 'player.json'); // Datos del jugador
        this.load.json('characterData', 'character.json'); // Datos base de los profesores
        this.load.json('progobjects','progobjects.json'); // Nombres objetos minijuego programacion
        this.load.json('levelsGestion', 'levelgestion1.json'); // Datos base de los profesores
        this.load.json('chat', 'chat.json'); // Mensajes aleatorios del chat
        this.load.json('dialogues', 'dialogues.json') //Todos los diálogos del juego
        // Cargamos la musica
        this.load.setPath("../Principal/assets/AUDIO/music/") // Path
        this.load.audio('mainMenuMusic', 'mainMenu/mainMenu.mp3');
        this.load.audio('musicMenuToni', 'mainMenu/menuToni.mp3');
        this.load.audio('musicMenuPablo', 'mainMenu/menuPablo.mp3');
        this.load.audio('musicMenuRuben', 'mainMenu/menuRuben.mp3');
        this.load.audio('dialogueMusic', 'dialogue/dialogue.mp3');
        this.load.audio('dialogueToniMusic', 'dialogue/dialogueToni.mp3');
        this.load.audio('dialoguePabloMusic', 'dialogue/dialoguePablo.mp3');
        this.load.audio('dialogueRubenMusic', 'dialogue/dialogueRuben.mp3');
        this.load.audio('minigameSelectionMusic', 'minigameSelection.mp3');
        this.load.audio('minigameMusic', 'minigame.mp3');
        this.load.audio('minigameDefeatMusic', 'minigameDefeat.mp3');
        this.load.audio('shopMusic', 'shop.mp3');
        this.load.audio('rpgMusic', 'RPGBattle.mp3');

        this.load.setPath("../ImagesWeb/IMG_Readme/")
        this.load.image('ProgramingMinigame', 'Programinggame.png');
        this.load.image('DesignMinigame', 'DesingGame.png');
        this.load.image('ManagementMinigame', 'Managementgame.png');
       
       // Efectos sonidos
        this.load.setPath("../Principal/assets/AUDIO/effect/") // Path

        this.load.audio('effectPablo', 'pablo3.mp3')
        this.load.audio('effectToni', 'toni3.mp3')
        this.load.audio('toniattack', 'toni5.mp3')
        this.load.audio('effectRuben', 'ruben3.mp3')
        this.load.audio('jump', 'jump.mp3')
        this.load.audio('clashing','marble.mp3')
        this.load.audio('getskill', 'LevelUp.mp3')
        this.load.audio('buttonSound', 'buttonSound.mp3')

        // Videos
        this.load.setPath("../Principal/assets/MP4/");
        this.load.video('winToni','winToni.mp4');
        this.load.video('winPablo', 'winPablo.mp4');
        this.load.video('winRuben', 'winRuben.mp4');
        // Empieza el load 
        this.load.start(); 
        this.load.on('complete', () => {
        this.registry.set('playerData', structuredClone(this.cache.json.get('playerData')));
        this.registry.set('characterData', structuredClone(this.cache.json.get('characterData'))); 
        this.scene.start('startMenu')}); // Esto mira si la escena termino de cargra preguntar a toni si es asi porque los saque con una busqueda rápida
    }

    update(time,delta)
    {
        this.lod.rotation += 0.002 * delta //Giramos hay que multiplicar por delta
    }

}