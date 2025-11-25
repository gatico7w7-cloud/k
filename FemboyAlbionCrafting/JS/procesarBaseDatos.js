// Script corregido para procesar la base de datos de Albion Online
class ProcesadorBaseDatos {
    constructor() {
        this.itemsProcesados = {
            itemsCrafteo: [],
            materialesRefinacion: []
        };
        
        // Recetas reales de Albion Online (simplificadas)
        this.recetasReales = {
            // Armaduras de Placas
            'HEAD_PLATE': { materiales: ['METALBAR'], cantidad: 2 },
            'ARMOR_PLATE': { materiales: ['METALBAR'], cantidad: 4 },
            'SHOES_PLATE': { materiales: ['METALBAR'], cantidad: 2 },
            
            // Armaduras de Cuero
            'HEAD_LEATHER': { materiales: ['LEATHER', 'CLOTH'], cantidad: [2, 1] },
            'ARMOR_LEATHER': { materiales: ['LEATHER', 'CLOTH'], cantidad: [4, 2] },
            'SHOES_LEATHER': { materiales: ['LEATHER', 'CLOTH'], cantidad: [2, 1] },
            
            // Armaduras de Tela
            'HEAD_CLOTH': { materiales: ['CLOTH'], cantidad: 2 },
            'ARMOR_CLOTH': { materiales: ['CLOTH'], cantidad: 4 },
            'SHOES_CLOTH': { materiales: ['CLOTH'], cantidad: 2 },
            
            // Armas
            '2H_BOW': { materiales: ['PLANKS', 'CLOTH'], cantidad: [8, 4] },
            '2H_AXE': { materiales: ['PLANKS', 'METALBAR'], cantidad: [8, 4] },
            '2H_SWORD': { materiales: ['PLANKS', 'METALBAR'], cantidad: [8, 4] },
            '2H_MACE': { materiales: ['PLANKS', 'METALBAR'], cantidad: [8, 4] },
            '2H_SPEAR': { materiales: ['PLANKS', 'METALBAR'], cantidad: [8, 4] },
            '2H_STAFF': { materiales: ['PLANKS', 'CLOTH'], cantidad: [8, 4] },
            
            // Herramientas
            'TOOL': { materiales: ['PLANKS', 'METALBAR'], cantidad: [2, 2] },
            
            // Bolsas
            'BAG': { materiales: ['LEATHER', 'CLOTH'], cantidad: [8, 6] }
        };
    }

    procesarBaseDatos(baseDatosCompleta) {
        console.log('🔍 Procesando base de datos con recetas reales...');
        
        baseDatosCompleta.forEach(item => {
            this.procesarItem(item);
        });

        console.log(`✅ Procesamiento completado:`);
        console.log(`   - Ítems de crafteo: ${this.itemsProcesados.itemsCrafteo.length}`);
        console.log(`   - Materiales refinación: ${this.itemsProcesados.materialesRefinacion.length}`);
        
        return this.itemsProcesados;
    }

    esItemCrafteable(item) {
        const categoriasNoCrafteables = [
            'QUESTITEM_TOKEN', 'FACTION', 'MOUNT', 'JOURNAL', 'LABORER',
            'ARTEFACT', 'SHARD', 'SOUL', 'RELIC', 'TRASH'
        ];

        const id = item.UniqueName || '';
        
        if (categoriasNoCrafteables.some(cat => id.includes(cat))) {
            return false;
        }

        const categoriasCrafteables = [
            '_HEAD_', '_ARMOR_', '_SHOES_', '_MAIN_', '_2H_', '_OFF_', 
            '_BAG_', '_CAPE_', '_TOOL_', '_MEAL_', '_POTION_'
        ];

        return categoriasCrafteables.some(cat => id.includes(cat));
    }

    esMaterialRefinacion(item) {
        const id = item.UniqueName || '';
        const materiales = ['_WOOD', '_PLANKS', '_STONE', '_BLOCK', '_ORE', '_METALBAR', '_FIBER', '_CLOTH', '_HIDE', '_LEATHER'];
        
        return materiales.some(mat => id.includes(mat)) && 
               !id.includes('_ARTEFACT') && 
               !id.includes('_JOURNAL');
    }

    procesarItem(item) {
        if (!item.UniqueName || !item.LocalizedNames) return;

        const id = item.UniqueName;
        const nombre = item.LocalizedNames['ES-ES'] || item.LocalizedNames['EN-US'] || id;
        
        const { categoria, tipo, subtipo } = this.determinarCategoriaYTipo(id);
        const { tier, encantamiento } = this.extraerTierYEncantamiento(id);

        const itemBase = {
            id: id,
            nombre: nombre,
            categoria: categoria,
            tipo: tipo,
            subtipo: subtipo,
            tier: tier,
            encantamiento: encantamiento
        };

        if (this.esMaterialRefinacion(item)) {
            this.procesarMaterialRefinacion(itemBase);
        } else if (this.esItemCrafteable(item)) {
            this.procesarItemCrafteo(itemBase);
        }
    }

    determinarCategoriaYTipo(id) {
        let categoria = 'Otros';
        let tipo = 'General';
        let subtipo = '';

        // Determinar categoría principal
        if (id.includes('_HEAD_')) {
            categoria = 'Armaduras';
            tipo = 'Casco';
        } else if (id.includes('_ARMOR_')) {
            categoria = 'Armaduras';
            tipo = 'Armadura';
        } else if (id.includes('_SHOES_')) {
            categoria = 'Armaduras';
            tipo = 'Botas';
        } else if (id.includes('_MAIN_') || id.includes('_2H_')) {
            categoria = 'Armas';
            tipo = 'Arma';
        } else if (id.includes('_OFF_')) {
            categoria = 'Armas';
            tipo = 'Escudo';
        } else if (id.includes('_BAG_')) {
            categoria = 'Bolsas';
            tipo = 'Bolsa';
        } else if (id.includes('_CAPE_')) {
            categoria = 'Capas';
            tipo = 'Capa';
        } else if (id.includes('_TOOL_')) {
            categoria = 'Herramientas';
            tipo = 'Herramienta';
        } else if (id.includes('_MEAL_')) {
            categoria = 'Alimentos';
            tipo = 'Comida';
        } else if (id.includes('_POTION_')) {
            categoria = 'Pociones';
            tipo = 'Poción';
        } else if (id.includes('_WOOD') || id.includes('_PLANKS')) {
            categoria = 'Materiales';
            tipo = 'Madera';
        } else if (id.includes('_STONE') || id.includes('_BLOCK')) {
            categoria = 'Materiales';
            tipo = 'Piedra';
        } else if (id.includes('_ORE') || id.includes('_METALBAR')) {
            categoria = 'Materiales';
            tipo = 'Metal';
        } else if (id.includes('_FIBER') || id.includes('_CLOTH')) {
            categoria = 'Materiales';
            tipo = 'Tela';
        } else if (id.includes('_HIDE') || id.includes('_LEATHER')) {
            categoria = 'Materiales';
            tipo = 'Cuero';
        }

        // Determinar subtipo específico
        if (id.includes('_LEATHER_')) subtipo = 'Cuero';
        else if (id.includes('_CLOTH_')) subtipo = 'Tela';
        else if (id.includes('_PLATE_')) subtipo = 'Placas';
        else if (id.includes('_BOW')) subtipo = 'Arco';
        else if (id.includes('_CROSSBOW')) subtipo = 'Ballesta';
        else if (id.includes('_SWORD')) subtipo = 'Espada';
        else if (id.includes('_AXE')) subtipo = 'Hacha';
        else if (id.includes('_MACE')) subtipo = 'Maza';
        else if (id.includes('_DAGGER')) subtipo = 'Daga';
        else if (id.includes('_SPEAR')) subtipo = 'Lanza';
        else if (id.includes('_STAFF')) subtipo = 'Bastón';
        else if (id.includes('_SHIELD')) subtipo = 'Escudo';
        else if (id.includes('_TORCH')) subtipo = 'Antorcha';

        return { categoria, tipo, subtipo };
    }

    extraerTierYEncantamiento(id) {
        const tierMatch = id.match(/T([0-9])/);
        const encantamientoMatch = id.match(/@([0-4])/);
        
        const tier = tierMatch ? parseInt(tierMatch[1]) : 1;
        const encantamiento = encantamientoMatch ? parseInt(encantamientoMatch[1]) : 0;

        return { tier, encantamiento };
    }

    procesarItemCrafteo(item) {
        const materiales = this.obtenerRecetaReal(item);
        
        if (materiales && materiales.length > 0) {
            const itemCrafteo = {
                ...item,
                materiales: materiales
            };
            this.itemsProcesados.itemsCrafteo.push(itemCrafteo);
        }
    }

    obtenerRecetaReal(item) {
        const materiales = [];
        let recetaKey = '';
        
        // Encontrar la receta correspondiente
        if (item.tipo === 'Casco') {
            if (item.subtipo === 'Placas') recetaKey = 'HEAD_PLATE';
            else if (item.subtipo === 'Cuero') recetaKey = 'HEAD_LEATHER';
            else if (item.subtipo === 'Tela') recetaKey = 'HEAD_CLOTH';
        } else if (item.tipo === 'Armadura') {
            if (item.subtipo === 'Placas') recetaKey = 'ARMOR_PLATE';
            else if (item.subtipo === 'Cuero') recetaKey = 'ARMOR_LEATHER';
            else if (item.subtipo === 'Tela') recetaKey = 'ARMOR_CLOTH';
        } else if (item.tipo === 'Botas') {
            if (item.subtipo === 'Placas') recetaKey = 'SHOES_PLATE';
            else if (item.subtipo === 'Cuero') recetaKey = 'SHOES_LEATHER';
            else if (item.subtipo === 'Tela') recetaKey = 'SHOES_CLOTH';
        } else if (item.tipo === 'Arma') {
            if (item.subtipo === 'Arco') recetaKey = '2H_BOW';
            else if (item.subtipo === 'Hacha') recetaKey = '2H_AXE';
            else if (item.subtipo === 'Espada') recetaKey = '2H_SWORD';
            else if (item.subtipo === 'Maza') recetaKey = '2H_MACE';
            else if (item.subtipo === 'Lanza') recetaKey = '2H_SPEAR';
            else if (item.subtipo === 'Bastón') recetaKey = '2H_STAFF';
        } else if (item.tipo === 'Herramienta') {
            recetaKey = 'TOOL';
        } else if (item.tipo === 'Bolsa') {
            recetaKey = 'BAG';
        }

        if (recetaKey && this.recetasReales[recetaKey]) {
            const receta = this.recetasReales[recetaKey];
            const sufijoEncantamiento = item.encantamiento > 0 ? `@${item.encantamiento}` : '';

            if (Array.isArray(receta.materiales)) {
                receta.materiales.forEach((material, index) => {
                    const cantidad = Array.isArray(receta.cantidad) ? receta.cantidad[index] : receta.cantidad;
                    // Ajustar cantidad por tier
                    const cantidadFinal = cantidad * item.tier;
                    
                    let materialId = '';
                    let materialNombre = '';
                    
                    switch (material) {
                        case 'METALBAR':
                            materialId = `T${item.tier}_METALBAR${sufijoEncantamiento}`;
                            materialNombre = `Lingote de Metal T${item.tier}`;
                            break;
                        case 'LEATHER':
                            materialId = `T${item.tier}_LEATHER${sufijoEncantamiento}`;
                            materialNombre = `Cuero T${item.tier}`;
                            break;
                        case 'CLOTH':
                            materialId = `T${item.tier}_CLOTH${sufijoEncantamiento}`;
                            materialNombre = `Tela T${item.tier}`;
                            break;
                        case 'PLANKS':
                            materialId = `T${item.tier}_PLANKS${sufijoEncantamiento}`;
                            materialNombre = `Tablones T${item.tier}`;
                            break;
                    }
                    
                    if (materialId) {
                        materiales.push({
                            id: materialId,
                            cantidad: cantidadFinal,
                            nombre: materialNombre
                        });
                    }
                });
            }
        }

        return materiales;
    }

    procesarMaterialRefinacion(item) {
        // Para refinación, necesitamos materiales del tier anterior sin refinar
        const tierEntrada = Math.max(2, item.tier - 1);
        let materialEntrada = '';
        let materialEntradaNombre = '';

        switch (item.tipo) {
            case 'Madera':
                materialEntrada = `T${tierEntrada}_WOOD`;
                materialEntradaNombre = `Madera T${tierEntrada}`;
                break;
            case 'Piedra':
                materialEntrada = `T${tierEntrada}_STONE`;
                materialEntradaNombre = `Piedra T${tierEntrada}`;
                break;
            case 'Metal':
                materialEntrada = `T${tierEntrada}_ORE`;
                materialEntradaNombre = `Mineral T${tierEntrada}`;
                break;
            case 'Tela':
                materialEntrada = `T${tierEntrada}_FIBER`;
                materialEntradaNombre = `Fibra T${tierEntrada}`;
                break;
            case 'Cuero':
                materialEntrada = `T${tierEntrada}_HIDE`;
                materialEntradaNombre = `Piel T${tierEntrada}`;
                break;
        }

        if (materialEntrada) {
            const materialRefinacion = {
                ...item,
                entrada: {
                    id: materialEntrada,
                    cantidad: 4, // Base para refinación
                    nombre: materialEntradaNombre
                },
                retornoBase: 0.45,
                bonusEspecializacion: 0.1
            };

            this.itemsProcesados.materialesRefinacion.push(materialRefinacion);
        }
    }

    guardarResultados() {
        const datosJSON = JSON.stringify(this.itemsProcesados, null, 2);
        const blob = new Blob([datosJSON], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'items.json';
        link.click();
        
        URL.revokeObjectURL(url);
    }
}

window.procesarBaseDatosAlbion = function(baseDatosCompleta) {
    const procesador = new ProcesadorBaseDatos();
    const resultado = procesador.procesarBaseDatos(baseDatosCompleta);
    
    console.log('🎉 Procesamiento completado con recetas reales!');
    console.log('Usa: procesador.guardarResultados() para descargar el archivo');
    
    return resultado;
}