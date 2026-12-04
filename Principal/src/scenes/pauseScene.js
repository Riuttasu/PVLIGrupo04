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
        let startButton = this.add.image(this.scale.width/2,450,'startButton');
        startButton.setDisplaySize(300,120);
        startButton.setInteractive().on('pointerdown',()=>{this.scene.stop(`${this.backgroundKey}`);this.scene.start('startMenu');});
    }
    unpause(){
        this.scene.resume(`${this.backgroundKey}`);
        this.scene.stop();
    }
}