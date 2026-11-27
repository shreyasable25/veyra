
const supabase = require("../config/supabase");

// Submit a contact message
exports.sendContactMessage = async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: "Name, email, subject and message are required"
            });
        }

        if (message.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: "Message must contain at least 10 characters"
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        const { data, error } = await supabase
            .from("contact_messages")
            .insert({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                phone: phone?.trim() || null,
                subject: subject.trim(),
                message: message.trim(),
                status: "Unread"
            })
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            success: true,
            message: {
                id: data.id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                subject: data.subject,
                message: data.message,
                status: data.status,
                createdAt: data.created_at
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Get all contact messages
exports.adminListMessages = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("contact_messages")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        const messages = data.map(m => ({
            ...m,
            createdAt: m.created_at
        }));

        res.status(200).json({ messages });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Update contact message
exports.adminUpdateMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Unread",
            "Read",
            "Replied",
            "Archived"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message status"
            });
        }

        const { data, error } = await supabase
            .from("contact_messages")
            .update({ status })
            .eq("id", id)
            .select()
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Contact message not found"
            });
        }

        res.status(200).json({
            success: true,
            message: {
                ...data,
                createdAt: data.created_at
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Delete contact message
exports.adminDeleteMessage = async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabase
            .from("contact_messages")
            .delete()
            .eq("id", id)
            .select("id");

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact message not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Contact message deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
