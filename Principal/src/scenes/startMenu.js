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
        let fondo = this.add.image(this.scale.width/2,this.scale.height/2,'startBackground');
        fondo.setDisplaySize(this.scale.width,this.scale.height);
        // Logo del juego
        let logo = this.add.image(350,300,'gameLogo');
        logo.setRotation(-0.15);
        logo.setDisplaySize(825,450);
        this.tweens.add(
        {
            targets: [ logo ],
            y: 270,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
            delay: 10
        })
        // Boton de empezar el juego
        let startButton = this.add.image(900,300,'playButton');
        startButton.setDisplaySize(300,120);
        startButton.setInteractive();
        startButton.on('pointerdown', ()=>{this.sound.play('buttonSound');this.scene.start('selectCharacter');});
        // Boton de creditos
        let creditsButton = this.add.image(700,550,'creditsButton');
        creditsButton.setDisplaySize(200,90);
        creditsButton.setInteractive();
        creditsButton.on('pointerdown', ()=>{this.sound.play('buttonSound');this.scene.start('credits');});
        // Boton de opciones 
        let optionsButton = this.add.image(950,550,'optionsButton');
        optionsButton.setDisplaySize(200,90);
        optionsButton.setInteractive();
        optionsButton.on('pointerdown', ()=>{this.sound.play('buttonSound');this.scene.start('options',{mainMenu: true});})
    }
}