
const supabase = require("../config/supabase");

const CATALOG_TYPES = [
    "interior",
    "kitchen",
    "wardrobe",
    "material",
    "wall",
    "paint",
    "palette",
    "ceiling",
    "light",
    "door",
    "furniture",
    "package",
    "vendor"
];

// Get all catalogue items
exports.getCatalogItems = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("catalog_items")
            .select("type, item_data")
            .order("title", { ascending: true });

        if (error) throw error;

        const items = {};
        CATALOG_TYPES.forEach(type => {
            items[type] = [];
        });

        data.forEach(record => {
            if (items[record.type]) {
                items[record.type].push(record.item_data);
            }
        });

        res.status(200).json({
            success: true,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Add a catalogue item
exports.addCatalogItem = async (req, res) => {
    try {
        const { type } = req.params;
        const item = req.body;

        if (!CATALOG_TYPES.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid catalogue type"
            });
        }

        if (!item.id || !item.title) {
            return res.status(400).json({
                success: false,
                message: "Item ID and title are required"
            });
        }

        const { data, error } = await supabase
            .from("catalog_items")
            .insert({
                item_id: item.id,
                type,
                title: item.title,
                item_data: { ...item, id: item.id, type }
            })
            .select("item_data")
            .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            item: data.item_data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Update a catalogue item
exports.updateCatalogItem = async (req, res) => {
    try {
        const { type, id } = req.params;
        const item = req.body;

        if (!CATALOG_TYPES.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid catalogue type"
            });
        }

        if (!item.title) {
            return res.status(400).json({
                success: false,
                message: "Item title is required"
            });
        }

        const updatedItem = { ...item, id, type };

        const { data, error } = await supabase
            .from("catalog_items")
            .update({
                title: updatedItem.title,
                item_data: updatedItem,
                updated_at: new Date().toISOString()
            })
            .eq("type", type)
            .eq("item_id", id)
            .select("item_data")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Catalogue item not found"
            });
        }

        res.status(200).json({
            success: true,
            item: data.item_data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Delete a catalogue item
exports.deleteCatalogItem = async (req, res) => {
    try {
        const { type, id } = req.params;

        if (!CATALOG_TYPES.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid catalogue type"
            });
        }

        const { data, error } = await supabase
            .from("catalog_items")
            .delete()
            .eq("type", type)
            .eq("item_id", id)
            .select("item_id");

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Catalogue item not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Catalogue item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
