export default class winScene extends Phaser.Scene{
    constructor(){
        super('winScene');
    }
    create(){
        this.sound.stopAll();
        // Pilla el profesor que se juega y pilla su key del video
        let playerData = this.registry.get('playerData'); 
        let videoKey;
        switch(playerData.characterID){
            case 0: videoKey = 'winToni'; break;
            case 1: videoKey = 'winPablo'; break;
            case 2: videoKey = 'winRuben'; break;
        }
        // Playea el video asi bien cool 
        let cinematic = this.add.video(this.scale.width/2,this.scale.height/2,videoKey);
        cinematic.once('created', ()=> { cinematic.setDisplaySize(this.scale.width,this.scale.height);})
        cinematic.play();
        // Cuando se acaba matamos el video en frente del jugador, hay que enseñarle quien manda
        cinematic.once('complete', ()=>{ cinematic.destroy(); this.drawScene(); })
    }
    drawScene(){
        // Escena guay
        // Fondo
        let background = this.add.image(this.scale.width/2,this.scale.height/2,'startBackground');
        background.setDisplaySize(this.scale.width,this.scale.height);
        // Texto de has ganado
        let text = this.add.text(10,100,"HAS GANADO!!!!1! FELICIDADES!!!!111!!!",{
            fontFamily: 'comicFont', fontSize: '60px', color: '#629700'
        })
        text.setStroke('#000000',10);
        // Otros textos
        let text2 = this.add.text(10,160,"Todo el budget (0€) ha ido a la animación que acabas de ver",{
            fontFamily: 'comicFont', fontSize: '35px', color: '#dacd19'
        })
        text2.setStroke('#000000',6);
        let text3 = this.add.text(10,220,"Anda dale, juega otra vez que sé que quieres :)",{
            fontFamily: 'comicFont', fontSize: '35px', color: '#f8ee65'
        })
        text3.setStroke('#000000',3);
        let text4 = this.add.text(10,400,"Pura aura",{
            fontFamily: 'comicFont', fontSize: '25px', color: '#658cf8'
        })
        text4.setStroke('#000000',3);
        // Boton de volver
        let backButton = this.add.image(550,450,'backButton');
        backButton.setDisplaySize(300,120);
        backButton.setInteractive().on('pointerdown', ()=>{this.scene.start('startMenu');}) // Ah shit, here we go again
    }
}