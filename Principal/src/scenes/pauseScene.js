/**
 * Escena de pausa llamada por escenas pausables al pulsar ESC
 */
export default class pauseScene extends Phaser.Scene{
    constructor(){
        super({key: 'pause'});
    }
    init(data){
        /**Key de la escena sobre la que se ha superpuesto este menu */
        this.backgroundKey = data.key;
    }
    create(){
         //Para que no se vea el juego de fondo totalmente
         let overlay = this.add.rectangle(  this.scale.width / 2,  this.scale.height / 2, this.scale.width, this.scale.height,0x6F2AA7, 0.4);
        this.scene.bringToTop(this.scene.key);
        // Pausa de la escena anterior
        this.scene.pause(`${this.backgroundKey}`);
        // Hearing
        this.input.keyboard.on('keydown-ESC', () => this.unpause());
        // Pausa la escena de fondo
        this.scene.pause(`${this.backgroundScene}`);
        // Botones
        /**Boton de volver */
        let backButton = this.add.image(this.scale.width/2,150,'backButton');
        backButton.setDisplaySize(300,120);
        backButton.setInteractive().on('pointerdown', () => this.unpause())
        /**Boton de opciones */
        let optionsButton = this.add.image(this.scale.width/2,300,'optionsButton');
        optionsButton.setDisplaySize(300,120);
        optionsButton.setInteractive().on('pointerdown',()=>{this.scene.start('options',{key: `${this.backgroundKey}`});});
        /**Boton de main menu */
        let startButton = this.add.image(this.scale.width/2,450,'exitButton');
        startButton.setDisplaySize(300,120);
        startButton.setInteractive().on('pointerdown',()=>
        {
            this.areyousure();
        });
       


    }
    unpause(){
        this.scene.resume(`${this.backgroundKey}`);
        this.scene.stop();
    }
    quit(){
        this.sound.stopAll();
        this.scene.stop(`${this.backgroundKey}`);this.scene.start('startMenu');
    }
    areyousure(){
        let text = this.add.text(0,525,"Salir al menu principal? Perderás tu progreso :(...",
            {fontStyle: 'bold', color: '#ff0000', fontSize: '30px',fontFamily: 'paperFont'}
        );
        text.setStroke('#000000',15);
        let backButton = this.add.image(this.scale.width/2 + 250,550,'exitButton');
        backButton.setDisplaySize(150,60);
        backButton.setInteractive().on('pointerdown', ()=>{this.quit();});
    }
}