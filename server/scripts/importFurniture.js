
const fs = require("fs");
const path = require("path");
const supabase = require("../config/supabase");

async function importFurniture() {
    try {
        // Read furniture JSON file
        const filePath = path.join(
            __dirname,
            "../data/furniture.json"
        );

        const furniture = JSON.parse(
            fs.readFileSync(filePath, "utf8")
        );

        console.log(`Found ${furniture.length} furniture products.`);

        // Prepare products for Supabase
        const products = furniture.map(item => ({
            item_id: item.id,
            type: item.type,
            title: item.title,
            item_data: item
        }));

        // Insert or update products
        const { data, error } = await supabase
            .from("catalog_items")
            .upsert(products, {
                onConflict: "type,item_id"
            })
            .select();

        if (error) throw error;

        console.log("Furniture imported successfully!");
        console.log("Products imported:", data.length);

    } catch (error) {
        console.error("Import failed:", error.message);
    }
}

importFurniture();
