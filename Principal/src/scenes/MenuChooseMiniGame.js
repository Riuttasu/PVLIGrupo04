import pausableScene from "./pausableScene.js";
/**esta es una escena que sirve para elegir el minijuego:
 * nos enseña las estadisisticas del personaje, la foto del profe.
 * están los botones para elegir el minijuego y te lleva a las escenas correspondientes al hacer click en el boton.
 * Si pasas el ratón por encima de cada boton te sale una descripcion del minijuego:
 * - qué hace.
 * - los controles.
 * - y una imagen de como se va a ver el minijuego.
 * Se añadirá un fondo.
*/

// estos son los colores que se van a usar para cada tipo.
const TYPE_STYLES = {
    Programming: { color: 0xe7d63c, hex: '#e7d63c', shape: 'circle', label: 'Prog.' },
    Design:      { color: 0xe74c3c, hex: '#e74c3c', shape: 'triangle', label: 'Desi.' },
    Management:  { color: 0x2ecc71, hex: '#2ecc71', shape: 'square', label: 'Mang.' }
};

/**esta es una escena que sirve para elegir el minijuego */
export default class MenuChooseMiniGame extends pausableScene{
    constructor() {
        super({key: 'MenuChooseMiniGame'});
    }
    init(data) {
        this.playerData = this.registry.get('playerData');
        // Data de si se ha vuelto de acabar un minijuego
        this.isWin = data.isWin;
        this.lastMinigame = data.backgroundScene;
        // Añadir los puntos del minijuego
        if(this.isWin != undefined && this.lastMinigame != undefined && this.isWin){
            // Suma los puntos dependiendo del minijuego
            switch(this.lastMinigame){
                case "programmingMinigame": this.playerData.programmingPoints+=10; break;
                case "DesignGame": this.playerData.designPoints+=10; break;
                case "ManagementGame": this.playerData.managementPoints+=10; break;
            }
        }
        if(this.lastMinigame != undefined)this.playerData.trainings--;
        else this.playerData.trainings += 4;
    }
    create() {
        console.log(this.playerData)
        //Musica
        this.sound.stopAll();
        this.sound.play('minigameSelectionMusic', { loop: true });

        let background = this.add.image(0, 0, 'chooseMinigameBackground');
        background.setOrigin(0, 0);
        background.setDisplaySize(this.scale.width,this.scale.height);

        super.create(); // Super de pausablescene para poder pausar
        //fondo de la escena
        //Fondo moradito, ya no es moradito, ahora es emo
        this.cameras.main.setBackgroundColor('#00120f');

        //Cogemos la informacion del personaje actual del juego 
        const characters = this.cache.json.get('characterData');
        this.currentProf = characters[this.playerData.characterID ];

        //la energia de cada tipo:
        this.managementPoints =this.playerData.managementPoints;
        this.designPoints = this.playerData.designPoints;
        this.programmingPoints = this.playerData.programmingPoints;

        //titulo
        // Bocadillo de diálogo del profesor
        const bubbleGfx = this.add.graphics();
        bubbleGfx.fillStyle(0xffffff, 1);
        bubbleGfx.fillRoundedRect(400, 35, 300, 175, 45);
        bubbleGfx.lineStyle(4, 0x2c3e50, 1);
        bubbleGfx.strokeRoundedRect(400, 35, 300, 175, 45);
        //Texto inicial del bocadillo, se puede cambiar con la función pushChat(msg)
        this.speechText = this.add.text(550, 122, `¡Elige un Minijuego ${this.currentProf.name}!\n Te quedan ${this.playerData.trainings} intentos`, {
            font: 'bold 30px Arial',
            color: '#2c3e50',
            align: 'center',
            wordWrap: { width: 200 }
        }).setOrigin(0.5);

        //metodos
        this.ButtonMinigame();
        this.Stadistics();
        this.TeacherPhoto();
        
    }
    // Crea los botones para elegir el minijuego
    // y que se puedan interacuar con ellos 
    // (mira los q hay en la descripcion de arriba para saber que hacen los botones).
    ButtonMinigame(){
        //boton para ir al minijuego de gestion
        let BotonManagement = this.add.rectangle(200,300,250,50,0x2ecc71).setStrokeStyle(4, 0x000000);
        BotonManagement.setInteractive();

        let textManagement = 
        this.add.text(200, 300, `Gestión`, {
            font: 'bold 18px Arial',        
            color: '#000000'
        }).setOrigin(0.5);

        //boton para ir al minijuego de programación
        let Botonprogramming = this.add.rectangle(550,300,250,50,0xe7d63c).setStrokeStyle(4, 0x000000);
        Botonprogramming.setInteractive();

        let textProgramming = 
        this.add.text(550, 300, `Programación`, {
            font: 'bold 18px Arial',        
            color: '#000000'
        }).setOrigin(0.5);


        //boton para ir al minijuego de diseño
        let BotonDesign = this.add.rectangle(900,300,250,50,0xe74c3c).setStrokeStyle(4, 0x000000);
        BotonDesign.setInteractive();

        let textDesign = 
        this.add.text(900, 300, `Diseño`, {
            font: 'bold 18px Arial',        
            color: '#000000'
        }).setOrigin(0.5);

        //boton para ir al minijuego de diseño
        let BotonSalir = this.add.rectangle(1000,100,150,50,0xffffff).setStrokeStyle(4, 0x000000);
        BotonSalir.setInteractive();

        let textSalir = 
        this.add.text(1000, 100, `Ir a la tienda`, {
            font: 'bold 18px Arial',        
            color: '#000000'
        }).setOrigin(0.5);

        //que los botones sean interactivos y cambien de escena al hacer click
        if(this.playerData.trainings > 0)
            {
                BotonManagement.on('pointerdown', ()=>{this.sound.stopAll();this.sound.play('buttonSound');this.scene.start('ManagementGame')}) // usamos flechi inportante ehhhh
                Botonprogramming.on('pointerdown', ()=>{this.sound.stopAll();this.sound.play('buttonSound');this.scene.start('programmingMinigame')}) // usamos flechi inportante ehhhh
                BotonDesign.on('pointerdown', ()=>{this.sound.stopAll();this.sound.play('buttonSound');this.scene.start('DesignGame')}) // usamos flechi inportante ehhhh
            }
        BotonSalir.on('pointerdown', ()=>{this.sound.stopAll();this.sound.play('buttonSound');this.registry.set('playerData', this.playerData);this.scene.start('StoreScene')})
        
        //que al pasar el mouse por encima del boton que salga la descripcion del minijuego
        BotonManagement.on('pointerover', ()=>{this.DescriptionManagement()})
        Botonprogramming.on('pointerover', ()=>{this.DescriptionProgramming()})
        BotonDesign.on('pointerover', ()=>{this.DescriptionDesign()})
        
        //que al quitar el mouse del boton que desaparezca la descripcion del minijuego
        BotonManagement.on('pointerout', ()=>{this.DescriptionContainer.destroy()})
        Botonprogramming.on('pointerout', ()=>{this.DescriptionContainer.destroy()})
        BotonDesign.on('pointerout', ()=>{this.DescriptionContainer.destroy()})
    }
    
    //Crea las barras de estadisticas de cada tipo 
    Stadistics(){
        // this.profStadisticsContainer = this.add.container(900, 100);
        
        // //Crea la capsula 
        // this.StadisticsDesign = this.add.rectangle(250, 475, 40, 200, 0xffffff).setStrokeStyle(4, TYPE_STYLES.Design.color);
        // this.StadisticsManagement = this.add.rectangle(310, 475, 40, 200, 0xffffff).setStrokeStyle(4, TYPE_STYLES.Management.color);
        // this.StadisticsProgrammings = this.add.rectangle(370, 475, 40, 200, 0xffffff).setStrokeStyle(4, TYPE_STYLES.Programming.color);

        // //la barra de energia se llene dependiendo de los puntos del jugador
        // this.BarraDesign = this.add.rectangle(230, 575, 40, this.designPoints, 0xf29f96).setOrigin(0, 1);
        // this.BarraManagement = this.add.rectangle(290, 575, 40, this.managementPoints, 0x87ecb1).setOrigin(0, 1);
        // this.BarraProgrammings = this.add.rectangle(350, 575, 40, this.programmingPoints, 0xf7f0aa).setOrigin(0, 1);
        this.profStadisticsContainer = this.add.container(300, 50);
        this.managementText = this.add.text(0, 0, `Gestión: ${this.managementPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Management'].hex
        }).setOrigin(0.5);

        this.programmingText = this.add.text(0, 75, `Programación: ${this.programmingPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Programming'].hex
        }).setOrigin(0.5);

        this.designText = this.add.text(0, 150, `Diseño: ${this.designPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Design'].hex
        }).setOrigin(0.5);

        this.profStadisticsContainer.add([this.managementText, this.designText, this.programmingText]);

    }

    //Crea la foto del profesor, su nombre y el estilo del profesor (el color que determina su tipo).
    //Esto lo hago cogiendo la informacion de JSON.
    TeacherPhoto(){
        //foto de profesor, nombre del profesor, y estilo del profesor (color)
        this.profPhotoContainer = this.add.container(100, 125);
        const profCard = this.add.rectangle(0, 0, 170, 200, 0xdfe6e9);
        profCard.setStrokeStyle(5, TYPE_STYLES[this.currentProf.style].color);

        const profSprite = this.add.image(0, -15, this.currentProf.sprite).setDisplaySize(140, 160);
        const profName = this.add.text(0, 70, `Prof. ${this.currentProf.name}`, {
            font: 'bold 18px Arial',        
            color: '#2c3e50'
        }).setOrigin(0.5);
        this.profPhotoContainer.add([profCard, profSprite, profName]);
    }

    /**Los tres siguientes metodos son las funciones que muestran la descripcion de cada minijuego, 
    * se llaman al pasar el mouse por encima del boton correspondiente.
    * 
    * En resumen, se crea un contenedor donde tiene el rectangulo donde se va a mostrar la descripcion
    * y el texto de la descripcion.
    * despues ya pongo una foto de cada minijuego cogiendolo de la capeta.
    */

    //descripcion del minijuego de programación
    DescriptionProgramming(){
        this.DescriptionContainer = this.add.container(550, 475);
        const descriptionCard = this.add.rectangle(0, 0, 900, 250, 10, 0xdfe6e9);
        descriptionCard.setStrokeStyle(5, TYPE_STYLES.Programming.color);

        this.imgProg = this.add.image(-250, 0, 'ProgramingMinigame').setDisplaySize(300, 200);

        this.DescriptionText = this.add.text(175, 0, 
            "Minijuego de Programación:\nAquí tendrás que recoger TODOS los conocimientos de programación\n\nControles:\nPulsa las teclas A, D para moverte", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
            wordWrap: {
                width: 500
            }
        }).setOrigin(0.5);
        this.DescriptionContainer.add([descriptionCard, this.DescriptionText, this.imgProg]);
    }

    //descripcion del minijuego de diseño
    DescriptionDesign(){
        this.DescriptionContainer = this.add.container(550, 475);
        const descriptionCard = this.add.rectangle(0, 0, 900, 250, 10, 0xdfe6e9);
        descriptionCard.setStrokeStyle(5, TYPE_STYLES.Design.color);

        this.imgDesign = this.add.image(-250, 0, 'DesignMinigame').setDisplaySize(300, 200);

        this.DescriptionText = this.add.text(175, 0, 
            "Minijuego de Diseño:\nTendrás que esquivar los obstáculos malvados durante 10 segundos.\n\nControles:\nPulsa la tecla espaciadora para saltar", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
            wordWrap: {
                width: 500
            }
        }).setOrigin(0.5);
        this.DescriptionContainer.add([descriptionCard, this.DescriptionText, this.imgDesign]);
    }
    //descripcion del minijuego de gestión
    DescriptionManagement(){
        this.DescriptionContainer = this.add.container(550, 475);
        const descriptionCard = this.add.rectangle(0, 0, 900, 250, 10, 0xdfe6e9);
        descriptionCard.setStrokeStyle(5, TYPE_STYLES.Management.color);

        this.imgManagement = this.add.image(-250, 0, 'ManagementMinigame').setDisplaySize(300, 200);

        this.DescriptionText = this.add.text(175, 0, 
            "Minijuego de Gestión:\nTendrás que intentar colocar cada bola en una posición para que se desacumule\n\nControles:\nPulsa las teclas A y D para mover la flechita y W para lanzar la bola", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
            wordWrap: {
                width: 500
            }
        }).setOrigin(0.5);
        this.DescriptionContainer.add([descriptionCard, this.DescriptionText, this.imgManagement]);
    }
}