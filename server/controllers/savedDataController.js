
const supabase = require("../config/supabase");

const allowedKeys = [
    "favorites",
    "collections",
    "projects",
    "budgetPlans",
    "settings",
    "recent"
];

// GET ALL SAVED DATA
exports.getAllSavedData = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("saved_data")
            .select("data_key, data_value")
            .eq("user_id", req.userId);

        if (error) throw error;

        const result = {};

        data.forEach(item => {
            result[item.data_key] = item.data_value;
        });

        res.json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// SAVE ONE CATEGORY
exports.saveData = async (req, res) => {
    try {
        const { key } = req.params;
        const { value } = req.body;

        if (!allowedKeys.includes(key)) {
            return res.status(400).json({
                message: "Invalid data category"
            });
        }

        if (value === undefined) {
            return res.status(400).json({
                message: "Value is required"
            });
        }

        const { error } = await supabase
            .from("saved_data")
            .upsert({
                user_id: req.userId,
                data_key: key,
                data_value: value,
                updated_at: new Date().toISOString()
            }, {
                onConflict: "user_id,data_key"
            });

        if (error) throw error;

        res.status(204).send();

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE ALL SAVED DATA
exports.clearSavedData = async (req, res) => {
    try {
        const { error } = await supabase
            .from("saved_data")
            .delete()
            .eq("user_id", req.userId);

        if (error) throw error;

        res.status(204).send();

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
