
const supabase = require("../config/supabase");

// Get quotations belonging to the logged-in user
exports.getMyQuotes = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("quotes")
            .select("*")
            .eq("user_id", req.userId)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const quotes = data.map((q) => ({
            ...q,
            ref: q.reference,
            userId: q.user_id,
            createdAt: q.created_at,
            contactName: q.contact_name,
            contactEmail: q.contact_email,
            contactPhone: q.contact_phone,
        }));

        res.status(200).json({ quotes });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

exports.createQuote = async (req, res) => {
    try {
        const q = req.body;

        const { data, error } = await supabase
            .from("quotes")
            .insert({
                reference: q.ref || `VEYRA-${Date.now()}`,
                service: q.service,
                area: q.area,
                work: q.work,
                budget: q.budget,
                timeline: q.timeline,
                vendor: q.vendor,
                contact_name: q.contactName || q.userName,
                contact_email: q.contactEmail || q.userEmail,
                contact_phone: q.contactPhone,
                city: q.city,
                user_id: req.userId,
                status: "New"
            })
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            quote: {
                ...data,
                ref: data.reference,
                userId: data.user_id,
                createdAt: data.created_at,
                contactName: data.contact_name,
                contactEmail: data.contact_email,
                contactPhone: data.contact_phone
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
