export default class pausableScene extends Phaser.Scene{
    constructor(key)
    {
        super (key);
    }
    create()
    {
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.launch('pause',{key : this.scene.key});
        });
    }
}