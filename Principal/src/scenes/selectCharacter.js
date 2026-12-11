export default class selectCharacter extends Phaser.Scene{
    constructor()
    {
        super({key:'selectCharacter'});
    }
    create()
    {
        let background = this.add.image(0, 0, 'BackgroundChoose');
        background.setOrigin(0, 0);
        background.setDisplaySize(this.scale.width,this.scale.height);

        this.selecting = false;
        const selecteffect = ['effectToni', 'effectPablo','effectRuben']; 
        const musicKeys = ["musicMenuToni", "musicMenuPablo", "musicMenuRuben"];
        if (!this.sound.isPlaying('mainMenuMusic')) {
            this.sound.stopAll();
            this.currentMusic = this.sound.add('mainMenuMusic', { loop: true });
            this.currentMusic.play();
        } else {
            // Si ya venía sonando de la escena anterior
            this.currentMusic = this.sound.get('mainMenuMusic');
        }
        this.rescale = 0
        this.playerData = this.registry.get('playerData');
        this.characters = this.registry.get('characterData');
        const TYPE_STYLES = {
            Programming: { color: 0xe7d63c, hex: '#e7d63c'},
            Design:      { color: 0xe74c3c, hex: '#e74c3c'},
            Management:  { color: 0x2ecc71, hex: '#2ecc71'}
        }
        const names = ["Toni", "Pablo", "Ruben"];
        

        //Creas los botones para cada profe 
        for (let i = 0; i < this.characters.length; i++){
            let button = this.add.rectangle(220 + 330*i,500,220,60, TYPE_STYLES[this.characters[i].style].color)
            button.setInteractive();
            button.setStrokeStyle(3, 0x000000, 1)
            let selectSounds = this.add.text(220 + 330*i, 500, this.characters[i].name, { font: '20px Arial', color: '#000000' }).setOrigin(0.5, 0.5)
            
            //Les asignamos funciones
           button.on('pointerdown', () => {
            if (this.selecting)
            {
                return; 
            }
            this.selecting = true; 
    let sound = this.sound.add(selecteffect[i]);

    sound.once('complete', () => {
        this.currentMusic.stop();
        this.setProfesor(this.characters[i], i);
    });

    sound.play();
});
            
            //Les ponemos las imágenes
            let image = this.add.image(220 + 330*i,225, names[i]).setDisplaySize(300, 400);
            image.setOrigin(0,1)
            this.tweens.add({
                targets: [ image ],
                scaleY: 0.11,
                duration: 300,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
                delay: 10
            });
            image.setOrigin(0.5, 0.5)
            button.on('pointerover', ()=> {
                this.changeMusic(musicKeys[i]); //Cambiamos la música al pasar el ratón por encima de cada profe
                const backflip = this.tweens.add({
                    targets: [image],
                    duration: 300,
                    y: 125,
                    scaleY: -0.05,
                    yoyo: true,
                    ease: "Linear"
                })
                backflip.once('complete', (tween, targets) => {
                this.tweens.add({
                    targets: [image],
                    duration: 100,
                    y: 225,
                    ease: "Linear"
                })
            })
            })
            
        };
    }
    changeMusic(key) {
        // Si ya está sonando la música de este profesor
        if (this.currentMusic && this.currentMusic.key === key) return;

        // Guardamos el segundo para que continue igual
        let currentTime = 0;
        if (this.currentMusic && this.currentMusic.isPlaying) {
            currentTime = this.currentMusic.seek;
        }
        
        this.sound.stopAll();
        this.currentMusic = this.sound.add(key, { loop: true });
        this.currentMusic.play({ seek: currentTime });
    }
    setProfesor(prof, index){
        this.playerData.characterID = index;
        this.playerData.level = 1;
        this.playerData.maxHealth = prof.iniHealth;
        this.playerData.programmingPoints = 0;
        this.playerData.designPoints = 0;
        this.playerData.managementPoints = 0;
        this.playerData.playerSkillsID = [...prof.skills]; //hay que clonarlos para que se modifiquen durante la partida
        this.playerData.skillsLevels = [...prof.skillsLevels];
        this.playerData.trainings = 0;
        
        this.scene.start('dialogueScene', {dialogueIndex: 0});
    }
}
 