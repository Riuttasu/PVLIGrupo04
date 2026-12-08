/**
 * 
 * Escena de opciones, launch con data de mainMenu booleano para diferenciar entre si se debe volver al menu principal o al de pausa
 */
export default class optionsScene extends Phaser.Scene
{
    constructor(){
        super('options');
    } 

    init(data)
    {
        if (data.mainMenu == undefined) this.isMain = false;
        else data.mainMenu ? this.isMain = true : this.isMain = false; 
        if(data.key != undefined) this.backgroundScene = data.key;
    }
    create()
    {
        // Salida por escape
        this.input.keyboard.on('keydown-ESC', () => {this.quit()});
        this.scene.bringToTop(this.scene.key); // Superpone la escena ante las demas
        // Fondo
        let background = this.add.image(this.scale.width/2,this.scale.height/2,'optionsBackground');
        background.setDisplaySize(this.scale.width,this.scale.height);
        // Header
        let header = this.add.text(this.scale.width/2,250,'Volumen',
        { fontFamily: 'paperFont', fontSize: '50px', fontStyle: 'bold', color: '#000000'});
        header.setStroke('#ffffff',15)
        header.setOrigin(0.5,0.5);
        // Slider
        let soundSlider = this.add.container(new SoundSlider(this,this.scale.width/2-150,300,0.5));
        // Boton de volver  
        let backButton = this.add.image(this.scale.width/2,500,'backButton');
        backButton.setDisplaySize(300,120);
        backButton.setInteractive().on('pointerdown',()=>{this.quit();});
    }
    // Funcion de volver, puede volver al menu principal o al de pausa
    quit(){
        if (this.isMain)
            this.scene.start('startMenu');
        else {
            this.scene.start('pause',{key: `${this.backgroundScene}`});
            this.scene.stop();
        }
    }
}

class SoundSlider extends Phaser.GameObjects.Container
{
    constructor(scene,x,y,soundVolume)
    {
        // Super y add a escena
        super(scene,x,y);
        this.scene.add.existing(this);
        // Const tamano rectangulos
        this.barWidth = 300;
        this.barHeight = 40;
        this.currentWidth = (this.barWidth-6)*soundVolume;
        // Rectangulos
        this.bars = new Phaser.GameObjects.Graphics(scene);
        // Bola
        this.ball = new Phaser.GameObjects.Image(scene,this.currentWidth,20,'soundBall');
        this.ball.setDisplaySize(32,this.barHeight); 
        this.ball.setInteractive({draggable: true});
        this.ball.on('drag', (pointer,dragX,dragY)=>{
            this.ball.x = Phaser.Math.Clamp(dragX,0,this.barWidth);
            this.scene.sound.setVolume(this.ball.x/this.barWidth);
            this.currentWidth = (this.ball.x/this.barWidth)*(this.barWidth-6);
        });
        // Texto
        this.text = new Phaser.GameObjects.Text(scene,this.barWidth+25,-5,'0',
            {fontFamily: 'paperFont', fontSize: '35px', color: '#000000', fontStyle: 'bold'}
        );
        this.text.setStroke('#ed9797',15);
        // Adds
        this.add(this.bars);
        this.add(this.ball);
        this.add(this.text);
    }
    preUpdate(t,dt)
    {
        // Update del texto
        this.text.setText(Math.trunc(this.ball.x/this.barWidth*100));
        // Update de la barra del slider
        this.bars.clear();
        this.bars.fillStyle(0x5b5b5b);
        this.bars.fillRoundedRect(-9,-9,this.barWidth+18,this.barHeight+18,23);
        this.bars.fillStyle(0x00000);
        this.bars.fillRoundedRect(0,0,this.barWidth,this.barHeight,20);
        this.bars.fillStyle(0xa0ffbe);
        if (this.currentWidth >= 7) this.bars.fillRoundedRect(3,3,this.currentWidth,this.barHeight-6,15);
        
    }
}