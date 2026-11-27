
const supabase = require("../config/supabase");

const adminMiddleware = async (req, res, next) => {
    try {
        const { data: user, error } = await supabase
            .from("users")
            .select("role")
            .eq("id", req.userId)
            .single();

        if (error || !user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        if (String(user.role).toLowerCase() !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin permission required."
            });
        }

        next();

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = adminMiddleware;
