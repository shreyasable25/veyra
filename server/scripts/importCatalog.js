
const fs = require("fs");
const path = require("path");
const supabase = require("../config/supabase");

async function importCatalog() {
    try {
        const filePath = path.join(__dirname, "../data/catalog.json");

        const catalog = JSON.parse(
            fs.readFileSync(filePath, "utf8")
        );

        console.log("Total catalogue records found:", catalog.length);

        const products = catalog.map((item) => ({
            item_id: String(item.id),
            type: item.type,
            title: item.title,
            item_data: item
        }));

        // Check for missing required fields
        const invalidItems = products.filter(
            item => !item.item_id || !item.type || !item.title
        );

        if (invalidItems.length > 0) {
            throw new Error(
                `${invalidItems.length} items have missing IDs, types or titles.`
            );
        }

        // Import in batches of 500
        const batchSize = 500;
        let imported = 0;

        for (let i = 0; i < products.length; i += batchSize) {
            const batch = products.slice(i, i + batchSize);

            const { error } = await supabase
                .from("catalog_items")
                .upsert(batch, {
                    onConflict: "type,item_id"
                });

            if (error) throw error;

            imported += batch.length;

            console.log(
                `Imported ${imported} of ${products.length} items`
            );
        }

        console.log("\nCatalogue import completed successfully!");

        const counts = {};

        catalog.forEach(item => {
            counts[item.type] = (counts[item.type] || 0) + 1;
        });

        console.log("\nCategory-wise records:");

        Object.entries(counts).forEach(([type, count]) => {
            console.log(`${type}: ${count}`);
        });

        console.log("\nTotal imported:", imported);

    } catch (error) {
        console.error("Catalogue import failed:", error.message);
    }
}

importCatalog();
