export default class startMenu extends Phaser.Scene{

    constructor()
    {
        super({key:'startMenu'});
    }
    create()
    {
        if(!this.sound.isPlaying('mainMenuMusic')){
            this.sound.stopAll();
            this.sound.play('mainMenuMusic', { loop: true });
        }
        // Fondo
        let fondo = this.add.image(0,0,'startBackground');
        fondo.setDisplaySize(this.scale.width,this.scale.height);
        // Boton de empezar el juego
        let startButton = this.add.image(900,150,'playButton');
        startButton.setDisplaySize(300,120);
        startButton.setInteractive();
        startButton.on('pointerdown', ()=>{this.scene.start('selectCharacter');});
        // Boton de creditos
        let creditsButton = this.add.image(900,300,'creditsButton');
        creditsButton.setDisplaySize(300,120);
        creditsButton.setInteractive();
        creditsButton.on('pointerdown', ()=>{this.scene.start('credits');});
        // Boton de opciones 
        let optionsButton = this.add.image(900,450,'optionsButton');
        optionsButton.setDisplaySize(300,120);
        optionsButton.setInteractive();
        optionsButton.on('pointerdown', ()=>{this.scene.start('options',{mainMenu: true});})
    }
}