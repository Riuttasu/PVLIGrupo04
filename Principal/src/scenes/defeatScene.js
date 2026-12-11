const TYPE_STYLES = {
    Programming: { color: 0xe7d63c, hex: '#e7d63c', shape: 'circle', label: 'Prog.' },
    Design:      { color: 0xe74c3c, hex: '#e74c3c', shape: 'triangle', label: 'Desi.' },
    Management:  { color: 0x2ecc71, hex: '#2ecc71', shape: 'square', label: 'Mang.' }
};

export default class defeatScene extends Phaser.Scene {
    constructor() {
        super({ key: 'defeatScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#00120f');

        //Guardar datos de json
        this.player = this.registry.get('playerData');
        this.skills = this.cache.json.get('skillsData');
        this.baseCharacters = this.cache.json.get('characterData');
        //Como los get de los json van por referencia hay que hacer una copia, de ahí el structuredClone
        if (!this.registry.has('characterData')) {
            this.registry.set('characterData', structuredClone(this.baseCharacters));
        }
        this.characters = this.registry.get('characterData');
        
        this.baseProf = this.baseCharacters[this.player.characterID % this.characters.length];
        this.currentProf = this.characters[this.player.characterID % this.characters.length];

        //if (!this.currentProf.skillsLevels) {
        //    this.currentProf.skillsLevels = new Array(this.baseProf.skills.length).fill(0);
        //}

        //musica
        this.sound.stopAll();
        switch(this.player.characterID) {
            case 0:
                this.sound.play('dialogueToniMusic', { loop: true });
                break;
            case 1:
                this.sound.play('dialoguePabloMusic', { loop: true });
                break;
            case 2:
                this.sound.play('dialogueRubenMusic', { loop: true });
                break;
            default:
                this.sound.play('dialogueMusic', { loop: true });
        }

        //Preparar ventajas
        //Habilidades que entre en la ventaja programación
        this.progOptions = this.player.playerSkillsID 
            .filter(id => !this.baseProf.skills.includes(id)) //Filtra las que coinciden, es decir, solo pasan las desbloqueadas
            .map(id => ({ id, skill: this.skills[id] })) // se guarda en vez de solo el índice, el indice con el objeto habilidad
            .filter(item => item.skill !== undefined); //Si la skill resulta que no existe la quita por si acaso

        //Habilidades que entre en la ventaja de diseño
        this.designOptions = this.baseProf.skills
        //SkillId es el indice dentro del compendio y baseIdx es el indice del array dentro de la lista de habilidades del profesor
            .map((skillId, baseIdx) => {
                const playerIdx = this.player.playerSkillsID.indexOf(skillId); //Buscas en qué indice está la habilidad correspondiente
                const level = playerIdx !== -1 ? (this.player.skillsLevels[playerIdx] || 0) : 0; //Hacer que no explote si el json está mal
                return { baseIdx, skillId, level, skill: this.skills[skillId] };//Se guarda en el array lo siguiente:
                //El índice en characters para saber donde guardarlo, el ID de la habilidad, el nivel al que llegó y sus detalles
            })
            .filter(item => item.skill !== undefined && item.level > 0); //Filtro por seguridad

        // Habilidades que entre en la ventaja de gestión
        this.hpGain = Math.round(this.player.maxHealth * 0.15); //la vida que conseguirían
        this.maxAllowedHp = this.baseProf.iniHealth * 10; //Máximo de HP que puede tener cualquier profe
        this.newBaseHp = Math.min(this.maxAllowedHp, this.player.maxHealth + this.hpGain); //La vida que tendría en la siguiente partida

        // Estado de selección
        this.selectedSection = 0; // 0: Programación, 1: Diseño, 2: Gestión
        this.progIndex = 0;
        this.designIndex = 0;
        this.isAnimatingCarousel = false;

        // Interfaz
        this.sectionContainers = []; //Contenedores de los paneles
        this.sectionBorders = []; //Otro para los bordes para los estilos

        this.setupProgrammingSection(); 
        this.setupDesignSection();     
        this.setupManagementSection();  
        this.setupProfPanel();        

        this.updateSectionFocus();

        // controles y eventos
        this.input.keyboard.on('keydown-UP', () => this.changeSection(-1));
        this.input.keyboard.on('keydown-W', () => this.changeSection(-1));
        this.input.keyboard.on('keydown-DOWN', () => this.changeSection(1));
        this.input.keyboard.on('keydown-S', () => this.changeSection(1));

        this.input.keyboard.on('keydown-LEFT', () => this.moveHorizontal(-1));
        this.input.keyboard.on('keydown-A', () => this.moveHorizontal(-1));
        this.input.keyboard.on('keydown-RIGHT', () => this.moveHorizontal(1));
        this.input.keyboard.on('keydown-D', () => this.moveHorizontal(1));

        this.input.keyboard.on('keydown-Z', () => this.confirmUpgrade());
        this.input.keyboard.on('keydown-ENTER', () => this.confirmUpgrade());
        this.input.keyboard.on('keydown-ESC', () => this.scene.start('MenuScene'));
    }
    /**Panel general para las 3 secciones */
    createSectionCard(y, style, title) {
        const x = 20, w = 790, h = 185; //Dimensiones del panel
        const container = this.add.container(x, y);

        const bg = this.add.graphics();
        bg.fillStyle(0xffffff, 1);
        bg.fillRoundedRect(0, 0, w, h, 16);

        const border = this.add.graphics();
        border.lineStyle(4, style.color, 1);
        border.strokeRoundedRect(0, 0, w, h, 16);

        // titulo
        const TitleText = this.add.text(20, 14, title, {
            font: 'bold 17px Arial',
            color: '#2c3e50'
        });

        container.add([bg, border, TitleText]);
        this.sectionContainers.push(container);
        this.sectionBorders.push({ border, w, h, color: style.color });

        return container;
    }

    setupProgrammingSection() {
        const container = this.createSectionCard(20, TYPE_STYLES.Programming, 'VENTAJA DE PROGRAMACIÓN — Aprender habilidad extra');
        //Si no se puede mejorar se añade un texto para que el jugador lo sepa
        if (this.progOptions.length === 0) {
            const defaultText = this.add.text(395, 105, 'No conseguiste habilidades nuevas en esta partida, skill issue', {
                font: 'bold 16px Arial',
                color: '#7f8c8d'
            }).setOrigin(0.5);
            container.add(defaultText);
            return;
        }

        // Carrusel horizontal
        this.progCarousel = this.setCarousel(container, 105);
        this.updateCarouselItems(
            this.progCarousel, //target
            this.progOptions.map(it => ({
                name: it.skill.name,
                type: it.skill.type,
                sub: it.skill.descriptionshort
            })),
            this.progIndex
        );
    }

    setupDesignSection() {
        const container = this.createSectionCard(217, TYPE_STYLES.Design, 'VENTAJA DE DISEÑO — Conservar mejora de habilidad base');

        if (this.designOptions.length === 0) {
            const emptyTxt = this.add.text(395, 105, 'No mejoraste ninguna habilidad base en esta partida.', {
                font: 'bold 16px Arial',
                color: '#7f8c8d'
            }).setOrigin(0.5);
            container.add(emptyTxt);
            return;
        }

        this.designCarousel = this.setCarousel(container, 105);
        this.updateCarouselItems(
            this.designCarousel,
            //Formatemaos la lista de habilidades para que sea más cómodo de actualizar
            this.designOptions.map(o => {
                const levelText = `Nv.${o.level}`;
                return {
                    name: o.skill.name,
                    type: o.skill.type,
                    sub: levelText
                };
            }),
            this.designIndex
        );
    }

    setupManagementSection() {
        const container = this.createSectionCard(414, TYPE_STYLES.Management, 'VENTAJA DE GESTIÓN — Conservar +15% de tu energía máxima');
        // Intrucciones del calculo para le jugador
        const infoText = this.add.text(395, 82,
            `Energía actual en partida: ${this.player.maxHealth}   ->   Bonus (+15%): +${this.hpGain} HP`, {
                font: 'bold 16px Arial',
                color: '#34495e'
            }).setOrigin(0.5);
        //Relativo con los números reales
        const resultText = this.add.text(395, 125,
            `Energía base del profesor: ${this.baseProf.iniHealth}  ->  Nueva energía base: ${this.newBaseHp}  (Máx: ${this.maxAllowedHp})`, {
                font: 'bold 18px Arial',
                color: '#27ae60'
            }).setOrigin(0.5);

        container.add([infoText, resultText]);
    }

    setupProfPanel() {
        const panelX = 825, panelY = 20, panelW = 255, panelH = 579; //Dimensiones
        const container = this.add.container(panelX, panelY);
        //Fondo
        const bg = this.add.graphics();
        bg.fillStyle(0xdfe6e9, 1);
        bg.fillRoundedRect(0, 0, panelW, panelH, 20);
        bg.lineStyle(5, TYPE_STYLES[this.currentProf.style].color, 1);
        bg.strokeRoundedRect(0, 0, panelW, panelH, 20);
        
        const title = this.add.text(panelW / 2, 32, 'HAS PERDIDO', {
            font: 'bold 26px Arial',
            color: '#c0392b'
        }).setOrigin(0.5);

        const subtitle = this.add.text(panelW / 2, 62, 'Elige 1 ventaja para tu próximo intento, ' + this.currentProf.name, {
            font: '11px Arial',
            color: '#2c3e50'
        }).setOrigin(0.5);

        const profSprite = this.add.image(panelW / 2, 235, this.currentProf.sprite).setDisplaySize(190, 240);

        const profName = this.add.text(panelW / 2, 385, 'Profesor ' + this.currentProf.name, {
            font: 'bold 22px Arial',
            color: '#2c3e50'
        }).setOrigin(0.5);

        const statsSummary = this.add.text(panelW / 2, 445,
            'Energía: ' + this.currentProf.iniHealth + '\nHabilidades: ' + this.currentProf.skills.length, {
                font: '16px Arial',
                color: '#34495e',
                align: 'center',
                lineSpacing: 8
            }).setOrigin(0.5);

        container.add([bg, title, subtitle, profSprite, profName, statsSummary]);
    }

    /**Crear carrusel genérico
     * @param {*} parentContainer a quien se le va a añadir
     * @param {*} centerY donde se coloca
    */
    setCarousel(parentContainer, centerY) {
        const track = this.add.container(0, centerY); //Contenedor temporal que se meterá en el parent

        // Posiciones X de las 3 tarjetas dentro del ancho de 790 que tiene el panel
        const positions = [145, 395, 645];
        const slots = positions.map((x, idx) => {
            const isCenter = idx === 1; //Si es la del centro es 1 sino está a los lados, es para diferenciar a la hora de crearlo a continuación
            const w = isCenter ? 245 : 200; //Ancho dependiendo del slot
            const h = isCenter ? 88 : 68; //Altura dependiendo del slot

            const card = this.add.container(x, 0); //contenedor de todos los elementos de la habilidad
            const box = this.add.rectangle(0, 0, w, h, isCenter ? 0xecf5ff : 0xf8f9fa).setStrokeStyle(3, isCenter ? 0x2c3e50 : 0x95a5a6);

            const nameTxt = this.add.text(-w / 2 + 14, -12, '', {
                font: isCenter ? 'bold 16px Arial' : '14px Arial',
                color: isCenter ? '#2c3e50' : '#7f8c8d',
                wordWrap: { width: w - 45 }
            }).setOrigin(0, 0.5);

            const subTxt = this.add.text(-w / 2 + 14, 18, '', {
                font: isCenter ? 'bold 13px Arial' : '11px Arial',
                color: '#5d6d7e'
            }).setOrigin(0, 0.5);

            const icon = this.add.graphics(); //icono del tipo que se actualizará en el update

            card.add([box, nameTxt, subTxt, icon]);
            track.add(card);

            return { card, box, nameTxt, subTxt, icon, w, isCenter };
        });

        // Flechas de los laterales laterales
        const leftArrow = this.add.text(22, centerY, '<-', { font: 'bold 20px Arial', color: '#7f8c8d' }).setOrigin(0.5);
        const rightArrow = this.add.text(768, centerY, '->', { font: 'bold 20px Arial', color: '#7f8c8d' }).setOrigin(0.5);

        parentContainer.add([track, leftArrow, rightArrow]);
        return { track, slots };
    }
    /**Actualizar el carrusel seleccionado con los nuevos datos
     * @param {*} carousel carrusel al que se quiere actualizar
     * @param {*} items Lista de habilidades del carrusel
     * @param {*} currentIndex indice del carrusel correspondiente
     */
    updateCarouselItems(carousel, items, currentIndex) {
        //Los tres índices por comodidad para el bucle
        const index = [(currentIndex - 1 + items.length) % items.length, currentIndex, (currentIndex + 1) % items.length];

        carousel.slots.forEach((slot, i) => {
            const item = items[index[i]]; //Habilidad que modificar

            slot.nameTxt.setText(item.name);
            slot.subTxt.setText(item.sub);
            if (slot.isCenter) {
                slot.box.setStrokeStyle(3, TYPE_STYLES[item.type].color);
            }
            this.drawTypeSymbol(slot.icon, TYPE_STYLES[item.type], slot.w / 2 - 20, 0, slot.isCenter ? 9 : 7);
        });
    }
    
    animateCarousel(carousel, items, currentIndex, dir, onComplete) {
        this.isAnimatingCarousel = true;
        // Desplazamos ligeramente en dirección contraria con los nuevos datos para que solo tengan que moverse al 0
        carousel.track.x = 45 * dir;
        this.updateCarouselItems(carousel, items, currentIndex);

        this.tweens.add({
            targets: carousel.track,
            x: 0,
            duration: 180,
            ease: 'Power2',
            onComplete: () => {
                this.isAnimatingCarousel = false;
                if (onComplete) onComplete(); //Sin esto no funciona y no entiendo por qué
            }
        });
    }

    // Controles
    /**Segun mueve arriba y abajo cambia el foco de las secciones a la nueva */
    changeSection(dir) {
        this.selectedSection = (this.selectedSection + dir + 3) % 3;
        this.updateSectionFocus();
    }

    updateSectionFocus() {
        this.sectionContainers.forEach((container, idx) => {
            const isSelected = idx === this.selectedSection;
            this.tweens.add({
                targets: container,
                alpha: isSelected ? 1 : 0.45,
                duration: 180,
                ease: 'Power2'
            });
        });
    }

    moveHorizontal(dir) {
        if (this.isAnimatingCarousel) return; //Solo puedes mover el carrusel una vez ha terminado de moverse

        if (this.selectedSection === 0 && this.progOptions.length > 1) {
            this.progIndex = (this.progIndex + dir + this.progOptions.length) % this.progOptions.length;
            const mapped = this.progOptions.map(it => ({
                name: it.skill.name,
                type: it.skill.type,
                sub: it.skill.descriptionshort
            }));
            this.animateCarousel(this.progCarousel, mapped, this.progIndex, dir);
        } else if (this.selectedSection === 1 && this.designOptions.length > 1) {
            const len = this.designOptions.length;
            this.designIndex = (this.designIndex + dir + len) % len;
            const mapped = this.designOptions.map(it => ({
                name: it.skill.name,
                type: it.skill.type,
                sub: `Nv.${it.level}`
            }));
            this.animateCarousel(this.designCarousel, mapped, this.designIndex, dir);
        }
    }

    confirmUpgrade() {
        //si está en programación sustituye la habilidad extra en currentProf.skills sin nivel extra
        if (this.selectedSection === 0) {
            if (this.progOptions.length === 0) return;

            // Mantenemos las habilidades base del JSON original + la nueva habilidad elegida (reemplaza la anterior)
            this.currentProf.skills = [...this.baseProf.skills, this.progOptions[this.progIndex].id]; //con los ... es una copia

            // skillsLevels no crece en tamaño y conserva solo los niveles base actuales porque la habilidad nueva siempre está a nivel 0
            this.currentProf.skillsLevels = this.currentProf.skillsLevels.slice(0, this.baseProf.skills.length);
        }
        // si está en diseño conserva el nivel de una habilidad base sustituyendo cualquier mejora anterior
        else if (this.selectedSection === 1) {
            if (this.designOptions.length === 0) return;
            const chosen = this.designOptions[this.designIndex];

            // Reiniciamos todos los niveles base a 0 
            const resetLevels = new Array(this.baseProf.skills.length).fill(0);
            resetLevels[chosen.baseIdx] = chosen.level;
            this.currentProf.skillsLevels = resetLevels;
        }
        // si está en gestión suma el 15% de player.maxHealth sobre la vida inicial base 
        else if (this.selectedSection === 2) {
            this.currentProf.iniHealth = this.newBaseHp;
        }
        //Aquí podría haber una animación o algo, ya veré
        // Volvemos al menú principal con el registry actualizado
        this.scene.start('selectCharacter');
    }

    drawTypeSymbol(graphics, style, x, y, radius) {
        graphics.clear();
        graphics.lineStyle(3, style.color, 1);
        if (style.shape === 'circle') {
            graphics.strokeCircle(x, y, radius);
        } else if (style.shape === 'triangle') {
            graphics.strokeTriangle(x, y - radius, x - radius, y + radius, x + radius, y + radius);
        } else {
            graphics.strokeRect(x - radius, y - radius, radius * 2, radius * 2);
        }
    }
}