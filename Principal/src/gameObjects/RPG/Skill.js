export default class Skill {
    constructor(skillData, level) {
        this.id = skillData.id;
        this.name = skillData.name;
        this.type = skillData.type;
        this.typedamage = skillData.typedamage
        this.cost = skillData.cost; 
        this.damage = skillData.damage[level];
        this.secondDamage = skillData.secondDamage ? skillData.secondDamage[level] : null; // Asignar secondDamage que solo existe en split attack
        this.targetType = skillData.targetType; // "single" o "all"
        this.descriptionshort = skillData.descriptionshort;
        this.descriptionlarge = skillData.descriptionlarge;
        this.energyCost = skillData.energyCost || 0; // Costo de energía, por defecto 0 si no se proporciona
    }
}